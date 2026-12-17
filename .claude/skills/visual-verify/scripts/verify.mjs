#!/usr/bin/env node
// Open a route in the running app, connected as an address or operator, and screenshot it.
// Also captures page health (console errors, uncaught exceptions, failed + 4xx/5xx requests), so a
// page that LOOKS fine but is actually broken (e.g. serving 404 chunks) gets flagged, not just imaged.
//
// Examples:
//   node scripts/verify.mjs --operator 4 --route /                 # dashboard as CSM operator #4
//   node scripts/verify.mjs --module cm --operator 2                # CM operator #2 (same deployment)
//   node scripts/verify.mjs --operator 4 --role rewards --route /settings
//   node scripts/verify.mjs --address 0xd8dA…96045 --route /keys
//   node scripts/verify.mjs --url http://127.0.0.1:3010 --operator 5   # another instance
//   node scripts/verify.mjs --operator 4 --theme dark               # dark mode
//   node scripts/verify.mjs --operator 4 --viewport mobile          # mobile layout
//   node scripts/verify.mjs --operator 4 --json                     # machine-readable result on stdout
//   node scripts/verify.mjs --operator 4 --selector '[data-testid="accountSectionHeader"]'  # one element
//   node scripts/verify.mjs --no-connect --route /                  # disconnected/welcome state, no wallet
//   node scripts/verify.mjs --address 0xe80e…28e8 --select-prompt   # the mandatory Choose a Node Operator modal
//                                                                   # (clears the cached pick so it reappears)
//   node scripts/verify.mjs --operator 12 --headed --keep-open     # watch it live, leave open
//
// Chain is auto-detected from --url. --module (default csm) says which module's operator --operator N is.
// Flags: --url <origin> | --operator N | --address 0x.. | --role manager|rewards | --route /path
//        --theme light|dark | --viewport mobile|tablet|desktop|WxH | --selector <css> (shoot one element)
//        --no-connect (capture without a wallet) | --select-prompt (capture the operator-selection modal)
//        --out file.png
//        --json (structured result to stdout; logs to stderr) | --chain 560048 | --module csm|csm02|cm (default csm)
//        --headed | --keep-open | --full
//        --fork [rpcUrl] (local anvil fork, default port from fork.env; tx-capable wallet, operators read from the fork)
//        --signing approve|reject|error|prompt (fork only, default approve) | --ipfs <gatewayUrl>
//        --flags '{"icsApplyForm":true}' | k=v,k2=v2 (feature flags -> localStorage)
//        --anvil-account [index] (fork only, default 0: connect as that anvil pre-funded account; the only source that can personal_sign/typed-data; combine with --operator N to pick operator N in the selection prompt; not with --address)
//        --survey-api <url> (survey API -> lido-user-config.surveyApiUrl; dev builds only) | --timeout <ms> (nav/ready waits, e.g. 120000 on a mainnet fork)
//        --cl-api <url> (CL API -> lido-user-config.clApiUrls[chain], e.g. the CL mock http://localhost:5052)
//        --wait <ms> (extra settle before the screenshot, default 2500; e.g. 30000 so mainnet cards finish loading)
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectAs, readState, diagnosticsSummary, setQuietLogs, log } from './lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SHOTS = join(HERE, '..', '.cache', 'shots');

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
  const src = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.info(src.slice(1, src.findIndex((l, i) => i > 0 && !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const flag = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? def : argv[i + 1];
};
const has = (name) => argv.includes(`--${name}`);
// Optional-value flag: `--fork` alone -> true, `--fork <url>` -> the url.
const optFlag = (name) => {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const next = argv[i + 1];
  return next && !next.startsWith('--') ? next : true;
};
// --flags '{"a":true}' or a=true,b=false (bare key -> true)
const parseFlags = (raw) => {
  if (!raw) return undefined;
  if (raw.trim().startsWith('{')) return JSON.parse(raw);
  return Object.fromEntries(
    raw.split(',').map((kv) => {
      const [k, v = 'true'] = kv.split('=');
      return [k.trim(), v.trim() === 'true' ? true : v.trim() === 'false' ? false : v.trim()];
    }),
  );
};

// On ANY failure, screenshot wherever we got stuck before reporting — a failure image (the modal that
// never opened, a blank card, the wrong page) is far more diagnostic than an error string alone.
const captureFailure = async (e, page, context, jsonMode) => {
  let shot = null;
  if (page) {
    try {
      mkdirSync(SHOTS, { recursive: true });
      shot = join(SHOTS, `FAILED-${Date.now()}.png`);
      await page.screenshot({ path: shot });
    } catch {
      shot = null; // a failure-screenshot failure must not mask the original error
    }
  }
  if (context) await context.close().catch(() => {});
  if (jsonMode) {
    process.stdout.write(JSON.stringify({ ok: false, error: e.message, screenshot: shot }) + '\n');
  } else {
    console.error('[visual-verify] FAILED:', e.message);
    if (shot) console.error('[visual-verify] failure screenshot ->', shot);
  }
  process.exit(1);
};

const main = async () => {
  const operatorId = flag('operator');
  const address = flag('address');
  const noConnect = has('no-connect');
  const selectPrompt = has('select-prompt');
  const selector = flag('selector');
  const jsonMode = has('json');
  if (jsonMode) setQuietLogs(true); // keep stdout clean for the JSON payload
  if (!noConnect && !operatorId && !address && !has('anvil-account')) {
    console.error('Provide --operator <id>, --address <0x…> or --anvil-account (or --no-connect). See header of this file for examples.');
    process.exit(2);
  }
  if (selectPrompt && noConnect) {
    console.error('--select-prompt needs a connected wallet: pass --address <0x…> or --operator <id> instead of --no-connect.');
    process.exit(2);
  }
  if (!['manager', 'rewards'].includes(flag('role', 'manager'))) {
    console.error('--role must be manager or rewards.');
    process.exit(2);
  }
  const route = flag('route', '/');
  const headless = !has('headed');

  // page/context are captured via onPage the instant they exist, so captureFailure can screenshot the
  // exact failure point even if connectAs throws partway through (e.g. operator not found, modal hang).
  let context, page;
  try {
    const conn = await connectAs({
      operatorId,
      address,
      role: flag('role', 'manager'),
      origin: flag('url') || flag('origin'), // undefined -> lib default ($APP_ORIGIN / localhost:3000)
      chainId: flag('chain') ? Number(flag('chain')) : undefined, // undefined -> auto-detect
      module: flag('module'), // csm|csm02|cm, undefined -> csm
      fork: optFlag('fork'), // --fork [url] -> local anvil fork, tx-capable wallet
      signing: flag('signing'), // approve|reject|error|prompt (fork only; default approve)
      ipfs: flag('ipfs'), // IPFS gateway url
      clApiUrl: flag('cl-api'),
      surveyApiUrl: flag('survey-api'), // survey API url -> lido-user-config (dev builds only)
      anvilAccount: optFlag('anvil-account'), // fork only: connect as an anvil pre-funded account (can sign messages)
      timeout: flag('timeout') ? Number(flag('timeout')) : undefined, // ms for navigation/ready waits
      wait: flag('wait') ? Number(flag('wait')) : undefined, // extra ms before the screenshot
      flags: parseFlags(flag('flags')), // feature flags -> localStorage
      route,
      headless,
      theme: flag('theme'), // light|dark, undefined -> app default
      viewport: flag('viewport'), // mobile|tablet|desktop|WxH, undefined -> default
      connect: !noConnect, // --no-connect -> capture the disconnected/welcome state
      selectPrompt, // --select-prompt -> leave the operator-selection modal open instead of resolving it
      onPage: (p, c) => {
        page = p;
        context = c;
      },
    });
    const { diagnostics, module, theme, viewport, origin, chainId, address: account, operator, fork, signing, accountSource, surveyApiUrl } = conn;

    // Resolve output path AFTER connecting so the default name can include the active module +
    // theme/viewport/selector variant — otherwise different variants would clobber each other.
    let out = flag('out');
    if (out) {
      if (!isAbsolute(out)) out = join(process.cwd(), out);
    } else {
      mkdirSync(SHOTS, { recursive: true });
      const who = noConnect ? 'disconnected' : operatorId ? `op${operatorId}-${flag('role', 'manager')}` : `addr-${(address || account).slice(0, 8)}`;
      const selSlug = selector ? 'el_' + selector.replace(/[^a-z0-9]+/gi, '').slice(0, 20) : '';
      const forkSlug = fork ? (signing && signing !== 'approve' ? `fork_${signing}` : 'fork') : '';
      const variant = [forkSlug, theme, viewport, selSlug, selectPrompt ? 'selectprompt' : ''].filter(Boolean).join('-');
      out = join(SHOTS, `${noConnect ? 'app' : module}-${who}${route.replace(/[^a-z0-9]+/gi, '_')}${variant ? '-' + variant : ''}.png`);
    }

    const state = await readState(page);
    log('STATE', JSON.stringify({ ...state, fork, signing, accountSource, surveyApiUrl }));
    if (!noConnect && !selectPrompt && operatorId != null) {
      const ok = state.operatorId === String(operatorId) && state.module === module;
      log(ok ? `confirmed operator ${module}#${operatorId} is active` : `WARN: requested ${module}#${operatorId} but showing ${state.module}#${state.operatorId}`);
    }
    // --selector shoots a single element (scrolls it into view first); otherwise the page/viewport.
    if (selector) {
      const el = page.locator(selector).first();
      if (!(await el.isVisible({ timeout: 10000 }).catch(() => false))) {
        throw new Error(`--selector "${selector}" matched no visible element on ${state.url}`);
      }
      await el.screenshot({ path: out });
      log(`screenshot (element ${selector}) ->`, out);
    } else {
      await page.screenshot({ path: out, fullPage: has('full') });
      log('screenshot ->', out);
    }

    // Page-health report — flags broken-but-pretty pages (404 chunks, runtime errors, failed requests).
    const health = diagnosticsSummary(diagnostics);
    if (health.total === 0) {
      log('page health: clean (no console/network errors)');
    } else {
      const c = health.counts;
      log(`page health: ${health.total} issue(s) — ${c.consoleErrors} console, ${c.pageErrors} pageerror, ${c.failedRequests} failed-req, ${c.httpErrors} HTTP 4xx/5xx`);
      for (const er of diagnostics.pageErrors.slice(0, 10)) log(`  pageerror: ${er}`);
      for (const er of diagnostics.consoleErrors.slice(0, 10)) log(`  console: ${er.text}`);
      for (const r of diagnostics.httpErrors.slice(0, 10)) log(`  HTTP ${r.status}: ${r.url}`);
      for (const r of diagnostics.failedRequests.slice(0, 10)) log(`  failed (${r.error}): ${r.url}`);
    }

    if (jsonMode) {
      // Single JSON object on stdout (logs were routed to stderr). `health.total > 0` is the
      // machine-readable "this page has problems" signal even when the screenshot looks fine.
      process.stdout.write(
        JSON.stringify(
          { ok: true, origin, module, chainId, fork, signing, accountSource, surveyApiUrl, theme: theme || null, viewport: viewport || null, route, connected: !noConnect, selector: selector || null, address: account, operator, screenshot: out, state, health, diagnostics },
          null,
          2,
        ) + '\n',
      );
    }

    if (has('keep-open')) {
      log('--keep-open set; leaving browser open. Ctrl-C to exit.');
      await new Promise(() => {});
    }
    await context.close();
  } catch (e) {
    await captureFailure(e, page, context, jsonMode);
  }
};

main().catch((e) => {
  console.error('[visual-verify] FAILED:', e.message);
  process.exit(1);
});
