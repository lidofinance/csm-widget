// Shared library for visual-verify: launches a browser with the csm-dev-wallet
// extension, connects as a given address/operator on the running app, and exposes
// the wallet controller for richer flows. Keep this dependency-light and the connect
// flow in ONE place so every script (and future agent) inherits the same verified path.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = join(HERE, '..');
const CACHE_DIR = join(SKILL_DIR, '.cache');
const DEV_WALLET_VERSION = '^2.3.0';
const DIST_DIR = join(CACHE_DIR, 'dist');
const DIST_ENTRY = join(DIST_DIR, 'playwright/index.js');
const FULL_INSTALL_ENTRY = join(CACHE_DIR, 'node_modules/csm-dev-wallet/dist/playwright/index.js');

// Import a package from the repo in cwd (not from this script's location), so the scripts can live
// outside the repo. Picks the ESM entry of `exports` (require.resolve would return the CJS build).
export const repoImport = async (spec) => {
  const req = createRequire(join(process.cwd(), 'package.json'));
  const [, name, sub] = spec.match(/^((?:@[^/]+\/)?[^/]+)(?:\/(.+))?$/);
  const base = req.resolve.paths(spec)?.find((p) => existsSync(join(p, name, 'package.json')));
  if (!base) throw new Error(`Cannot find "${name}" from ${process.cwd()} — run the script from the repo root (after yarn install)`);
  const dir = join(base, name);
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const entry = pkg.exports?.[sub ? `./${sub}` : '.'];
  const rel = typeof entry === 'string' ? entry : entry?.import?.default ?? entry?.import ?? entry?.default ?? (sub ? sub : pkg.module ?? pkg.main ?? 'index.js');
  return import(pathToFileURL(join(dir, rel)).href);
};

export const ORIGIN = process.env.APP_ORIGIN || 'http://localhost:3000';
export const HOODI = 560048;
const ANVIL_CHAIN = 31337; // the only network where csm-dev-wallet signs/sends for arbitrary addresses
const REPO_ROOT = join(HERE, '../../../..');

let LOG_STDERR = false;
// Route progress logs to stderr instead of stdout. --json callers enable this so stdout carries ONLY
// the JSON payload (data on stdout, diagnostics on stderr — the conventional split).
export const setQuietLogs = (v = true) => {
  LOG_STDERR = v;
};
export const log = (...a) =>
  LOG_STDERR
    ? process.stderr.write(`[visual-verify] ${a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`)
    : console.info('[visual-verify]', ...a);

// Named viewport presets (logical px). Callers pass a preset name or an explicit "WIDTHxHEIGHT".
export const VIEWPORTS = {
  mobile: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
};
export const resolveViewport = (spec) => {
  if (!spec) return null;
  if (VIEWPORTS[spec]) return { name: spec, ...VIEWPORTS[spec] };
  const m = String(spec).match(/^(\d+)x(\d+)$/i);
  if (m) return { name: spec, width: Number(m[1]), height: Number(m[2]) };
  throw new Error(`Unknown viewport "${spec}" — use mobile|tablet|desktop or WIDTHxHEIGHT (e.g. 414x896)`);
};

// csm-dev-wallet isn't a project dependency (it's a dev/QA tool). Resolve it from the
// project if present; otherwise acquire it into an isolated cache so we never mutate the
// repo's package.json/node_modules. We only need the prebuilt `dist/` (~712KB: the
// extension + the Playwright helper), NOT the package's heavy build deps (react/viem/two
// Lido SDKs, ~149MB). At runtime `dist/playwright/index.js` imports only path/url + a bare
// `import 'playwright'` — which Node resolves UP the tree to the repo's existing install —
// so fetching just the tarball and extracting `dist/` is enough, and ~30s faster.
export const loadDevWallet = async () => {
  // 1. Project devDep, if ever added. Cheapest path; let Node's resolver handle it.
  try {
    return await repoImport('csm-dev-wallet/playwright');
  } catch {
    /* fall through to cache */
  }
  // 2. Already-extracted dist in the cache → instant on repeat runs.
  if (existsSync(DIST_ENTRY)) {
    return import(pathToFileURL(DIST_ENTRY).href);
  }
  // 3. Lean first run: pack the tarball, extract only `package/dist`.
  try {
    return await fetchDistOnly();
  } catch (e) {
    // 4. Self-heal: if the lean import fails because a *future* helper version grew a new
    //    runtime dependency (bare import that isn't in the repo's tree), fall back to a full
    //    `npm install` so its node_modules are present. Only triggers on real dependency
    //    drift — the common case stays lean.
    if (e?.code !== 'ERR_MODULE_NOT_FOUND') throw e;
    log(`lean dist is missing a runtime dependency (${e.message.split('\n')[0]}) — falling back to full install`);
    return fullInstall();
  }
};

// Fetch just the published tarball and extract its `dist/` into CACHE_DIR/dist, then import
// the helper. `npm pack` downloads the .tgz without touching node_modules; `tar --strip-components=1
// package/dist` lands `package/dist/playwright` → CACHE_DIR/dist/playwright and likewise for
// the extension, so the helper's `resolve(__dirname, "../extension")` points at CACHE_DIR/dist/extension.
const fetchDistOnly = async () => {
  log(`csm-dev-wallet not found — fetching ${DEV_WALLET_VERSION} dist into ${CACHE_DIR} (one-time, lean)…`);
  mkdirSync(CACHE_DIR, { recursive: true });
  // execFileSync (no shell): args as an array so versions/paths can't be read as shell metacharacters.
  // --silent so the only stdout is the produced filename; trim CR/whitespace npm may append.
  const tgzName = execFileSync(
    'npm',
    ['pack', `csm-dev-wallet@${DEV_WALLET_VERSION}`, '--pack-destination', CACHE_DIR, '--silent'],
    { encoding: 'utf8' },
  )
    .trim()
    .split('\n')
    .pop()
    .trim();
  // Prefer npm's reported name; fall back to globbing the .tgz in CACHE_DIR if stdout was empty.
  const tgz = tgzName && existsSync(join(CACHE_DIR, tgzName))
    ? join(CACHE_DIR, tgzName)
    : join(CACHE_DIR, readdirSync(CACHE_DIR).find((f) => f.endsWith('.tgz')) ?? '');
  if (!existsSync(tgz)) throw new Error(`npm pack produced no .tgz in ${CACHE_DIR}`);
  try {
    execFileSync('tar', ['-xzf', tgz, '-C', CACHE_DIR, '--strip-components=1', 'package/dist'], { stdio: 'inherit' });
  } finally {
    rmSync(tgz, { force: true }); // the tarball is throwaway once dist/ is extracted
  }
  if (!existsSync(DIST_ENTRY)) throw new Error(`extracted dist missing ${DIST_ENTRY}`);
  return import(pathToFileURL(DIST_ENTRY).href);
};

// Full dependency install — the original behaviour, kept as a self-healing fallback for the
// rare case the helper gains a runtime dep the repo doesn't already provide.
const fullInstall = () => {
  log(`installing ${DEV_WALLET_VERSION} (full deps) into ${CACHE_DIR}…`);
  mkdirSync(CACHE_DIR, { recursive: true });
  execFileSync(
    'npm',
    ['install', `csm-dev-wallet@${DEV_WALLET_VERSION}`, '--prefix', CACHE_DIR, '--no-audit', '--no-fund', '--silent'],
    { stdio: 'inherit' },
  );
  return import(pathToFileURL(FULL_INSTALL_ENTRY).href);
};

const moduleKeys = (role) => {
  if (role !== 'manager' && role !== 'rewards') throw new Error(`Unknown role "${role}" — use manager|rewards`);
  return `${role}Address`;
};

// One deployment serves every module the SDK deploys on its chain; the active module comes from the
// selected operator. `module` here only says which module's operator `operatorId` means (ids repeat
// across modules). Lowercase names are the dev wallet's; the app's cache stores SDK names.
const SDK_MODULE = { csm: 'CSM', csm02: 'CSM_02', cm: 'CM' };
const SHORT_MODULE = { CSM: 'csm', CSM_02: 'csm02', CM: 'cm' };
export const DEFAULT_MODULE = 'csm';
export const parseModule = (v) => {
  const m = String(v).toLowerCase().replace('_', '');
  if (!SDK_MODULE[m]) throw new Error(`Unknown module "${v}" — use csm|csm02|cm`);
  return m;
};
export const deployedModules = async (chainId) => {
  try {
    const { getDeployedModules } = await repoImport('@lidofinance/lido-csm-sdk/common');
    return getDeployedModules(chainId).map((m) => SHORT_MODULE[m]);
  } catch (e) {
    log(`module set not chain-checked (${e.message.split('\n')[0]}); assuming all`);
    return Object.keys(SDK_MODULE);
  }
};
// Chain from /runtime/window-env.js (`window.__env__.defaultChain`).
export const detectAppConfig = async (origin) => {
  let chainId = HOODI;
  try {
    const res = await fetch(`${origin}/runtime/window-env.js`);
    chainId = Number((res.ok ? await res.text() : '').match(/"defaultChain":(\d+)/)?.[1]) || HOODI;
  } catch (e) {
    log(`could not detect chain from ${origin} (${e.message}); assuming ${HOODI}`);
  }
  return { chainId, modules: await deployedModules(chainId) };
};

// The app caches the active operator per address in localStorage `sm-no-<checksummed address>` =
// {id, module: SDK name}; on load the cached pick wins whenever the address still manages it.
export const operatorCacheKey = async (address) => {
  const { getAddress } = await repoImport('viem');
  return `sm-no-${getAddress(address)}`;
};
// Seeded with a numeric id on purpose: the app rewrites it with a string id once it resolves the
// operator, which waitOperatorResolved uses as a viewport-independent "resolved" signal.
const operatorCacheValue = (operatorId, module) => JSON.stringify({ id: Number(operatorId), module: SDK_MODULE[parseModule(module)] });

// Seeded once per tab (sessionStorage guard): an init script reruns on every navigation and would
// otherwise undo later in-app switches.
const seedOperatorPick = async (context, { address, operatorId, module }) => {
  const key = await operatorCacheKey(address);
  await context.addInitScript(
    ([k, v]) => {
      try {
        if (sessionStorage.getItem('vv-operator-seeded') === k) return;
        sessionStorage.setItem('vv-operator-seeded', k);
        localStorage.setItem(k, v);
      } catch {
        /* localStorage unavailable on this page — harmless */
      }
    },
    [key, operatorCacheValue(operatorId, module)],
  );
};

const forkAccounts = async (forkUrl) => {
  const res = await fetch(forkUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_accounts', params: [] }),
  });
  return (await res.json()).result ?? [];
};

// `fork` true -> http://127.0.0.1:<port from fork.env> for the app chain; a string is used as-is.
export const resolveForkUrl = (fork, chainId) => {
  if (!fork) return null;
  if (typeof fork === 'string') return fork;
  const env = {};
  try {
    for (const l of readFileSync(join(REPO_ROOT, 'fork.env'), 'utf8').split('\n')) {
      const m = l.match(/^\s*(\w+)\s*=\s*(\d+)/);
      if (m) env[m[1]] = m[2];
    }
  } catch {
    /* no fork.env — use defaults */
  }
  const port = { 1: env.MAINNET_PORT || 8545, [HOODI]: env.HOODI_PORT || 8547 }[chainId];
  if (!port) throw new Error(`No default fork port for chain ${chainId} — pass an explicit fork URL`);
  return `http://127.0.0.1:${port}`;
};

const assertForkReachable = async (forkUrl, chainId) => {
  const hint = `Start it: docker compose --env-file fork.env --profile ${chainId === 1 ? 'mainnet' : 'hoodi'} up -d --wait (or: anvil -f <rpc> --port <port> --chain-id ${chainId})`;
  let got;
  try {
    const res = await fetch(forkUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_chainId', params: [] }),
    });
    got = Number((await res.json()).result);
  } catch (e) {
    throw new Error(`Fork ${forkUrl} unreachable (${e.message}). ${hint}`);
  }
  if (got !== chainId) throw new Error(`Fork ${forkUrl} reports chain ${got}, app expects ${chainId} (anvil needs --chain-id ${chainId}). ${hint}`);
};

// Merge-write JSON into a localStorage key before app JS runs, keeping anything already stored there.
const seedStorageJson = (context, key, patch) =>
  context.addInitScript(
    ([k, p]) => {
      try {
        const cur = JSON.parse(localStorage.getItem(k) || '{}');
        const next = { ...cur, ...p };
        for (const [pk, pv] of Object.entries(p)) {
          if (pv && typeof pv === 'object' && !Array.isArray(pv)) next[pk] = { ...(cur[pk] || {}), ...pv };
        }
        localStorage.setItem(k, JSON.stringify(next));
      } catch {
        /* localStorage unavailable on this page — harmless */
      }
    },
    [key, patch],
  );

// Click "Continue" in the "Confirm your Node Operator" modal the tx forms open before sending.
// No-op (returns false) when it doesn't show up within `timeout`.
export const confirmOperatorIfAsked = async (page, timeout = 30000) => {
  const btn = page.getByRole('button', { name: 'Continue', exact: true });
  if (!(await btn.first().waitFor({ state: 'visible', timeout }).then(() => true, () => false))) return false;
  await btn.first().click();
  return true;
};

// Click the SIWE "Sign in" button and wait for sessionStorage `siwe-token-<address>` = `"Bearer <jwt>"`.
// Needs `anvilAccount` on a fork (only signing source) and a reachable survey API. Returns the token.
export const siweSignIn = async (page, timeout = 30000) => {
  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  const handle = await page
    .waitForFunction(
      () => {
        const key = Object.keys(sessionStorage).find((k) => k.startsWith('siwe-token-'));
        return key ? sessionStorage.getItem(key) : null;
      },
      undefined,
      { timeout },
    )
    .catch(() => {
      throw new Error('no siwe-token after Sign in: survey API unreachable or the signature was rejected');
    });
  const raw = await handle.jsonValue();
  return raw.startsWith('"') ? JSON.parse(raw) : raw; // the app stores it JSON-encoded
};

// Navigate with retries + an app-readiness wait. The local dev server cold-compiles on first hit and
// can hang past `domcontentloaded` (the event never fires) or briefly serve 404 chunks — a single
// plain goto then just times out. Instead: `commit` the navigation (resolves as soon as the response
// starts, not blocked on a slow/stuck load), then wait for the app shell to actually render (the
// connect button, the account chip, or the operator-selection prompt). On failure, retry the whole navigation — a fresh
// goto picks up freshly-compiled chunks once the server settles. Used for the first load and every
// route change.
const APP_READY = '[data-testid="connectBtn"], [data-testid="accountSectionHeader"], [data-testid="selectModalOperatorRow"]';
// /test/* mock pages render <Layout dummy>: no connect button or account chip.
const MOCK_READY = 'main h1, main h2, main h3';
const readySelector = (url) => (/^\/test\//.test(new URL(url).pathname) ? MOCK_READY : APP_READY);
export const gotoReady = async (page, url, { attempts = 3, navTimeout = 25000, readyTimeout = 25000 } = {}) => {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try {
      await page.goto(url, { waitUntil: 'commit', timeout: navTimeout });
      await page.waitForSelector(readySelector(url), { state: 'visible', timeout: readyTimeout });
      if (i > 1) log(`navigate ${url}: ready on attempt ${i}`);
      return;
    } catch (e) {
      lastErr = e;
      log(`navigate ${url}: attempt ${i}/${attempts} not ready (${e.message.split('\n')[0]})${i < attempts ? ' — retrying' : ''}`);
      if (i < attempts) await page.waitForTimeout(1500 * i);
    }
  }
  throw new Error(
    `App at ${url} never became ready after ${attempts} attempts — the dev server may still be compiling or serving stale 404 chunks. Re-run, or restart "yarn dev". (last: ${lastErr?.message?.split('\n')[0]})`,
  );
};

// Capture page-health signals for the whole session: console errors, uncaught exceptions, failed
// requests, and 4xx/5xx responses. This catches "looks fine but is broken" pages — e.g. a dev server
// serving 404 chunks (invisible in a screenshot) or a runtime error that blanked a card. Extension/
// data/blob URLs and benign aborted requests (canceled by our navigations) are filtered so the signal
// stays app-relevant. Returns a live object the caller reads after the page settles.
export const attachDiagnostics = (page) => {
  const d = { consoleErrors: [], pageErrors: [], failedRequests: [], httpErrors: [] };
  const internal = (url = '') => /^(chrome-extension|data|blob|about):/.test(url);
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text().slice(0, 400);
    if (!d.consoleErrors.some((e) => e.text === text)) d.consoleErrors.push({ text, location: m.location()?.url || undefined });
  });
  page.on('pageerror', (e) => {
    const text = String(e?.message || e).slice(0, 400);
    if (!d.pageErrors.includes(text)) d.pageErrors.push(text);
  });
  page.on('requestfailed', (r) => {
    const url = r.url();
    const error = r.failure()?.errorText || '';
    if (internal(url) || error === 'net::ERR_ABORTED') return; // ERR_ABORTED ≈ request canceled by a navigation/reload, not a real fault
    if (!d.failedRequests.some((x) => x.url === url)) d.failedRequests.push({ url, method: r.method(), error });
  });
  page.on('response', (r) => {
    const status = r.status();
    const url = r.url();
    if (status < 400 || internal(url)) return;
    if (!d.httpErrors.some((x) => x.url === url && x.status === status)) d.httpErrors.push({ url, status, method: r.request().method() });
  });
  return d;
};

// Roll diagnostics up into per-category counts + a total — for a one-line summary or a JSON field.
export const diagnosticsSummary = (d) => {
  const counts = {
    consoleErrors: d.consoleErrors.length,
    pageErrors: d.pageErrors.length,
    failedRequests: d.failedRequests.length,
    httpErrors: d.httpErrors.length,
  };
  return { total: Object.values(counts).reduce((a, b) => a + b, 0), counts };
};

// Open the app already connected as `address` (or as `module` operator #`operatorId`'s `role` address).
// `origin` may be any instance (defaults to localhost:3000 / $APP_ORIGIN); chainId auto-detects from the
// app unless given. `selectPrompt: true` captures the mandatory operator-selection prompt instead of
// resolving it. Returns { context, wallet, page, diagnostics, address, operator, origin, module,
// chainId, theme, viewport, … }. Caller is responsible for context.close().
export const connectAs = async ({
  address,
  operatorId,
  role = 'manager',
  origin = ORIGIN,
  module = DEFAULT_MODULE, // which module `operatorId` belongs to
  chainId,
  route = '/',
  headless = true,
  theme,
  viewport,
  connect = true,
  selectPrompt = false, // capture the operator-selection prompt instead of auto-resolving it
  fork, // true | RPC url: run against a local anvil fork (tx-capable wallet)
  signing, // 'approve'|'reject'|'error'|'prompt' (default 'approve' with a fork; live chains are watch-only)
  ipfs, // IPFS gateway url seeded into lido-user-config.ipfsGateways (fork: local kubo gateway)
  clApiUrl, // seeded into lido-user-config.clApiUrls[chainId] (e.g. the CL mock http://localhost:5052)
  surveyApiUrl, // seeded into lido-user-config.surveyApiUrl (dev builds only; prod CSP blocks http://localhost)
  timeout, // ms for navigation + app-ready waits (default 25s, 60s ready after a fork reload); raise for slow first loads, e.g. mainnet fork
  wait, // extra ms to let data cards load before the screenshot (default 2500); raise on a cold mainnet fork
  anvilAccount, // fork only: true | index -> connect as that anvil pre-funded account (the only source that can sign messages)
  flags, // { flagName: boolean } -> localStorage 'lido-feature-flags'
  onPage, // invoked (page, context, diagnostics) as soon as the page exists — lets callers
  //         screenshot the failure point even if a later step throws.
} = {}) => {
  const detected = await detectAppConfig(origin);
  module = parseModule(module);
  chainId = chainId ?? detected.chainId;
  if (operatorId != null && !detected.modules.includes(module)) {
    throw new Error(`${module} is not deployed on chain ${chainId} (deployed: ${detected.modules.join(', ')})`);
  }
  const forkUrl = resolveForkUrl(fork, chainId);
  if (forkUrl) await assertForkReachable(forkUrl, chainId);
  else if (signing) log(`WARN: signing=${signing} ignored on a live chain — live RPC is watch-only, txs would fail (use fork)`);
  let accountSource;
  if (anvilAccount != null && anvilAccount !== false) {
    if (!forkUrl) throw new Error('--anvil-account needs --fork (anvil pre-funded accounts only exist on a fork)');
    if (address) throw new Error('--anvil-account conflicts with --address (it picks the address itself); --operator N is allowed and picks N in the selection prompt');
    const index = anvilAccount === true ? 0 : Number(anvilAccount);
    const accounts = await forkAccounts(forkUrl);
    if (!accounts[index]) throw new Error(`Fork ${forkUrl} has no eth_accounts[${index}] (${accounts.length} accounts)`);
    address = accounts[index];
    accountSource = { type: 'anvil', index };
    log(`anvil account #${index} = ${address}`);
  }
  const signingMode = forkUrl ? signing ?? 'approve' : undefined;
  // In fork mode the wallet must sit on the anvil network (31337) to sign; the dapp still sees `chainId`.
  const walletNetwork = forkUrl ? ANVIL_CHAIN : chainId;
  log(`target ${origin} — module=${module} chain=${chainId}${forkUrl ? ` fork=${forkUrl} signing=${signingMode}` : ''}`);
  if (theme && !['light', 'dark'].includes(theme)) throw new Error('--theme must be light or dark');
  const vp = resolveViewport(viewport);
  const nav = timeout ? { navTimeout: timeout, readyTimeout: timeout } : undefined;
  const forkNav = timeout ? nav : { readyTimeout: 60000 };

  const { launch } = await loadDevWallet();
  const { context, wallet } = await launch({ headless });
  await wallet.setup({ origin, network: walletNetwork, signingMode });
  if (forkUrl) {
    // The wallet only learns the forked-from chain from its popup UI; without it the dapp sees 0x7a69.
    const sw = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker', { timeout: 10000 }));
    await sw.evaluate((id) => chrome.storage.session.set({ anvilForkedFrom: id }), chainId);
  }
  const userConfig = {};
  if (forkUrl) userConfig.rpcUrls = { [chainId]: forkUrl };
  if (clApiUrl) userConfig.clApiUrls = { [chainId]: clApiUrl };
  if (ipfs) userConfig.ipfsGateways = [ipfs];
  if (surveyApiUrl) userConfig.surveyApiUrl = surveyApiUrl;
  if (Object.keys(userConfig).length) await seedStorageJson(context, 'lido-user-config', userConfig);
  if (flags && Object.keys(flags).length) await seedStorageJson(context, 'lido-feature-flags', flags);

  const page = await context.newPage();
  const diagnostics = attachDiagnostics(page); // start collecting console/network health before any nav
  onPage?.(page, context, diagnostics); // hand refs to the caller now, so a failure mid-flow is still screenshot-able
  // Set viewport + color scheme BEFORE navigating so the page renders at the right size/theme from
  // the first paint. The app follows prefers-color-scheme, so emulateMedia drives the theme without
  // touching the toggler (which can be hidden behind a menu at narrow viewports).
  if (vp) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    log(`viewport ${vp.name} (${vp.width}x${vp.height})`);
  }
  if (theme) await page.emulateMedia({ colorScheme: theme });

  // `connect: false` captures the genuine disconnected/welcome state — no account, no modal, no operator.
  // Otherwise we connect by SEEDING the exact localStorage wagmi/reef-knot persist after a real connect,
  // so the app auto-reconnects the injected wallet on load — skipping the connectBtn/terms/"Browser"
  // clicks. When the address is known upfront (--address) we seed before the first load (one load, no
  // modal); for --operator the address needs a page+RPC to resolve, so that case seeds and reloads below.
  // `connectModal` stays as a self-healing fallback if a seeded reconnect doesn't take (wagmi.store
  // schema bump, terms-version key drift, etc.).
  let target = connect ? address || null : null;
  const pickOperator = operatorId != null && !selectPrompt;
  if (target) {
    await wallet.setup({ origin, network: walletNetwork, account: target, accountSource, signingMode }); // eth_accounts returns it from boot
    await seedConnection(context, { address: target, chainId });
    if (pickOperator) await seedOperatorPick(context, { address: target, operatorId, module });
  }
  if (selectPrompt) {
    // Force the prompt to reappear even if an earlier run cached a pick for this address: clear only
    // the `sm-`-prefixed keys the app writes the selection under, leaving the wagmi/reef-knot keys
    // seedConnection just wrote intact — otherwise the app wouldn't reconnect at all.
    await context.addInitScript(() => {
      try {
        Object.keys(localStorage)
          .filter((k) => k.startsWith('sm-'))
          .forEach((k) => localStorage.removeItem(k));
      } catch {
        /* localStorage unavailable on this page — harmless */
      }
    });
  }
  await gotoReady(page, origin, nav);

  if (connect) {
    try {
      await wallet.setRpcUrl(page, walletNetwork, forkUrl ?? `${origin}/api/rpc`);
    } catch (e) {
      log('setRpcUrl warn:', e.message);
    }
    if (forkUrl) {
      await page.evaluate((id) => window.ethereum.request({ method: 'wallet_testSetNetwork', params: [{ chainId: id }] }), ANVIL_CHAIN);
      if (target) await gotoReady(page, origin, forkNav); // reload so the app boots against the fork
    }

    if (!target && operatorId != null) {
      // The same id is a different operator in each module. refreshOperators pulls live data via the
      // app's RPC proxy; on a just-started/recompiling dev server it can come back empty, making
      // getOperator throw "not found" — retry once with an explicit rpcUrl, then a clear error.
      let op = null;
      // On a cold lazy fork (mainnet) each refresh times out at the wallet's 30s RPC limit but still
      // warms the fork's state cache, so later attempts succeed — give forks more tries.
      for (let attempt = 0; attempt < (forkUrl ? 4 : 2) && !op; attempt++) {
        // Fork operators may not exist live, so read the fork directly (chainId stays the app chain: the
        // helper has no operator table for 31337).
        const rpcUrl = forkUrl ?? (attempt ? `${origin}/api/rpc` : undefined);
        await wallet.refreshOperators(page, chainId, module, rpcUrl).catch(() => {});
        op = await wallet.getOperator(page, String(operatorId), chainId, module).catch(() => null);
      }
      if (!op) {
        throw new Error(`Could not load ${module} operator #${operatorId} from ${origin} — is the app fully started and is #${operatorId} a valid ${module} operator? (try scripts/operators.mjs to list valid ids)`);
      }
      target = op[moduleKeys(role)];
      if (!target) throw new Error(`Operator #${operatorId} has no ${role} address`);
      log(`${module} operator #${operatorId} ${role} = ${target}`);
      await wallet.switchAccount(page, target, accountSource);
      await seedConnection(context, { address: target, chainId });
      if (pickOperator) await seedOperatorPick(context, { address: target, operatorId, module });
      await gotoReady(page, origin, forkUrl ? forkNav : nav); // reload so wagmi boots with the seeded connection
    }
    if (!target) throw new Error('Provide { address } or { operatorId } (or connect:false to capture the disconnected state)');

    // Confirm the seeded reconnect actually connected; otherwise fall back to the proven modal flow.
    if (await isConnected(page)) {
      log('connected via seeded session (modal skipped)');
    } else {
      log('seeded reconnect did not take — using the connect modal');
      await wallet.switchAccount(page, target, accountSource);
      await connectModal(page);
    }

    if (!selectPrompt && operatorId == null) await resolveOperatorSelection(page);
  }

  if (route && route !== '/') {
    await gotoReady(page, origin + route, forkUrl ? forkNav : nav);
    if (connect && !selectPrompt && operatorId == null) await resolveOperatorSelection(page);
  }
  await settle(page, wait);

  // The seeded pick only takes when the connected address manages that module's operator; confirm it
  // from the app's own cache, which it rewrites to whatever it resolved.
  let operator = null;
  if (connect && !selectPrompt) {
    const current = operatorId != null ? await ensureOperator(page, operatorId, module) : await currentOperator(page);
    operator = current.operator;
    module = current.module ?? module;
  }
  // Verify the theme took (and fall back to the toggler if emulateMedia were ever ignored).
  if (theme) await ensureTheme(page, theme);
  return { context, wallet, page, diagnostics, address: target, operator, origin, module, chainId, theme, viewport: vp?.name, fork: forkUrl, signing: signingMode ?? null, accountSource: accountSource ?? null, surveyApiUrl: surveyApiUrl ?? null };
};

// The verified connect flow: connectBtn -> accept Terms checkbox -> pick the injected
// "Browser" wallet -> wait for the header account chip. The Terms checkbox gates the
// wallet buttons, and the injected provider shows up as "Browser" (the browserExtension
// connector), not by the wallet's own name.
export const connectModal = async (page) => {
  await page.getByTestId('connectBtn').first().click();
  await page.waitForTimeout(700);
  const cb = page.getByRole('checkbox').first();
  if (await cb.isVisible({ timeout: 1500 }).catch(() => false)) {
    if (!(await cb.isChecked().catch(() => false))) {
      await cb.check({ force: true }).catch(() => cb.click({ force: true }));
    }
  }
  await page.waitForTimeout(300);
  await page.locator('button, [role="button"], a').filter({ hasText: /^Browser/ }).first().click();
  if (!(await isConnected(page, 20000))) {
    throw new Error('connect modal did not produce a connected session (no account chip, no operator-selection prompt)');
  }
};

// Is a wallet currently connected? Used to confirm a seeded reconnect: the header account chip or a
// pending operator-selection prompt.
export const isConnected = (page, timeout = 15000) =>
  page
    .waitForFunction(
      () =>
        !!(
          document.querySelector('[data-testid="accountSectionHeader"]') ||
          document.querySelector('[data-testid="selectModalOperatorRow"]')
        ),
      { timeout },
    )
    .then(() => true)
    .catch(() => false);

// Seed the EXACT localStorage that wagmi + reef-knot persist after a real connect (captured from a live
// session), so the app auto-reconnects the injected "browserExtension" connector on the next load —
// no connectBtn/terms/"Browser" clicks. Registered via addInitScript, so it lands before the app's JS
// on every navigation in this context. Format notes: reef-knot terms flag is a raw `true`; the wagmi
// connector ids are JSON strings; `wagmi.store` encodes its `connections` Map as {__type:'Map', value}
// keyed by a connection uid that must match `current` and the connector's `uid`. If wagmi/reef-knot bump
// these shapes, the seeded reconnect simply won't take and connectAs falls back to the modal.
export const seedConnection = async (context, { address, chainId }) => {
  const uid = 'vv-seeded-connection';
  const store = {
    state: {
      connections: {
        __type: 'Map',
        value: [[uid, { accounts: [address], chainId, connector: { id: 'browserExtension', name: 'Browser', type: 'injected', uid } }]],
      },
      chainId,
      current: uid,
    },
    version: 3,
  };
  await context.addInitScript(
    ([storeJson]) => {
      try {
        localStorage.setItem('reef-knot_accept-terms_n2', 'true');
        localStorage.setItem('wagmi.recentConnectorId', '"browserExtension"');
        localStorage.setItem('wagmi.reef-knot_reconnect-wallet-id', '"browserExtension"');
        localStorage.setItem('wagmi.store', storeJson);
      } catch {
        /* localStorage unavailable on this page — harmless; modal fallback covers it */
      }
    },
    [JSON.stringify(store)],
  );
};

// After any navigation/reload/account-change the header chip re-renders asynchronously
// (wagmi reconnects, balances fetch). Wait for the header to resolve to connected OR
// disconnected before reading/screenshotting, otherwise you capture a blank chip.
export const settle = async (page, extraMs = 2500) => {
  await page
    .waitForFunction(
      () =>
        document.querySelector('[data-testid="accountSectionHeader"]') ||
        document.querySelector('[data-testid="connectBtn"]'),
      { timeout: 25000 },
    )
    .catch(() => {});
  await page.waitForTimeout(extraMs);
};

// The connected account's cached operator pick ({id, module: SDK name} or null) and the header's #id.
const readOperatorCache = (page) =>
  page.evaluate(async () => {
    const accounts = await window.ethereum?.request({ method: 'eth_accounts' }).catch(() => []);
    const want = accounts?.[0] && `sm-no-${accounts[0]}`.toLowerCase();
    const key = want && Object.keys(localStorage).find((k) => k.toLowerCase() === want);
    let cached = null;
    try {
      cached = key ? JSON.parse(localStorage.getItem(key)) : null;
    } catch {
      /* corrupted entry — the app ignores it too */
    }
    const headerId = (document.querySelector('[data-testid="nodeOperatorHeader"]')?.innerText || '').match(/#(\d+)/)?.[1] ?? null;
    return { account: accounts?.[0] ?? null, cached, headerId, prompt: !!document.querySelector('[data-testid="selectModalOperatorRow"]') };
  });

// Snapshot of what the app currently shows — handy for assertions/logging.
export const readState = async (page) => {
  const base = await page.evaluate(() => {
    const t = (id) => document.querySelector(`[data-testid="${id}"]`)?.innerText?.replace(/\s+/g, ' ').trim() || null;
    return {
      url: location.pathname,
      // not `!connectBtn`: /test/* mock pages render neither the button nor the chip
      connected: !!document.querySelector('[data-testid="accountSectionHeader"], [data-testid="selectModalOperatorRow"]'),
      account: t('accountSectionHeader'),
      operator: t('nodeOperatorHeader'),
      selectPrompt: !!document.querySelector('[data-testid="selectModalOperatorRow"]'),
    };
  });
  const { operator, module } = await currentOperator(page);
  return { ...base, operatorId: operator, module };
};

// The numeric id of the operator the app currently shows (from the header chip), or null.
export const currentOperatorId = async (page) => (await readOperatorCache(page)).headerId;

// The active operator as { operator: id, module: csm|csm02|cm } (nulls when none). The module comes from
// the app's cache because the UI names CSM and CSM_02 operators alike ("CSM#4").
export const currentOperator = async (page) => {
  const { cached, headerId, prompt } = await readOperatorCache(page);
  const resolved = typeof cached?.id === 'string';
  if (prompt || !resolved || (headerId && headerId !== cached.id)) return { operator: headerId, module: null };
  return { operator: cached.id, module: SHORT_MODULE[cached.module] ?? null };
};

const promptRows = async (page) =>
  (await page.getByTestId('selectModalOperatorRow').allInnerTexts().catch(() => [])).map((t) => t.replace(/\s+/g, ' ').trim());

// Waits until operators loaded: the app wrote its own pick (string id), the sidebar switcher rendered
// (desktop only, and only for wallets with operators) or the selection prompt opened.
const waitOperatorResolved = async (page, timeout = 20000) => {
  const { account } = await readOperatorCache(page);
  const key = account ? await operatorCacheKey(account) : null;
  await page
    .waitForFunction(
      (k) => {
        if (document.querySelector('[data-testid="selectModalOperatorRow"], [data-testid="nodeOperatorHeader"]')) return true;
        try {
          return typeof JSON.parse(localStorage.getItem(k) || 'null')?.id === 'string';
        } catch {
          return false;
        }
      },
      key,
      { timeout },
    )
    .catch(() => {});
};

// Resolve the mandatory "Choose a Node Operator" prompt the app opens when the connected wallet
// manages 2+ operators and no cached pick matches one of them by clicking its first row (the whole row
// is the click target). To pick a specific operator use ensureOperator: rows can't tell CSM from CSM_02.
// No-op when no prompt is open, so it is safe to call after every navigation.
export const resolveOperatorSelection = async (page) => {
  await waitOperatorResolved(page, 10000);
  const rows = page.getByTestId('selectModalOperatorRow');
  if (!(await rows.first().isVisible({ timeout: 3000 }).catch(() => false))) {
    return { prompted: false, selected: null };
  }
  const picked = (await rows.first().innerText().catch(() => '')).match(/#(\d+)/)?.[1] ?? null;
  await rows.first().click();
  await rows.first().waitFor({ state: 'detached', timeout: 10000 }).catch(() => {});
  await settle(page);
  log(`selected operator #${picked} (first row) in the selection prompt`);
  return { prompted: true, selected: picked };
};

// Make the app's active operator be `module` #operatorId: write the app's cached pick and reload (the
// in-memory selection outranks the cache, so a storage write alone does not switch). Changes only the
// app-level selection, not the wallet account; throws when the connected address doesn't manage it.
export const ensureOperator = async (page, operatorId, module = DEFAULT_MODULE) => {
  const want = { operator: String(operatorId), module: parseModule(module) };
  const label = `${want.module}#${want.operator}`;
  const matches = (c) => c.operator === want.operator && c.module === want.module;
  await waitOperatorResolved(page);
  if (matches(await currentOperator(page))) return { switched: false, ...want };

  const { account } = await readOperatorCache(page);
  if (!account) throw new Error(`Cannot select ${label}: no connected account`);
  const key = await operatorCacheKey(account);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, operatorCacheValue(want.operator, want.module)]);
  await gotoReady(page, page.url());
  await waitOperatorResolved(page);
  await settle(page);
  const current = await currentOperator(page);
  if (!matches(current)) {
    const rows = await promptRows(page);
    const shown = rows.length ? `selection prompt shows ${JSON.stringify(rows)}` : `app shows ${current.module ?? '?'}#${current.operator}`;
    throw new Error(`Operator ${label} is not available for ${account}: ${shown}`);
  }
  log(`switched in-app to operator ${label}`);
  return { switched: true, ...want };
};

// Detect the app's current theme from the perceived luminance of the page background (light ≈ 0.96,
// dark ≈ 0.11) — independent of any lido-ui/styled-components internals or DOM markers.
export const detectTheme = (page) =>
  page.evaluate(() => {
    const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    if (!m) return null;
    const [r, g, b] = m.map(Number);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5 ? 'dark' : 'light';
  });

// Force the app into `desired` theme ('light'|'dark'). The app follows prefers-color-scheme, which
// connectAs sets via emulateMedia before load; this verifies it took and, as a fallback, clicks the
// header theme toggler (handles the unlikely case emulateMedia is ignored). Max two clicks.
export const ensureTheme = async (page, desired) => {
  for (let i = 0; i < 2; i++) {
    if ((await detectTheme(page)) === desired) return desired;
    const tog = page.getByTestId('themeToggler').first();
    if (!(await tog.isVisible({ timeout: 2000 }).catch(() => false))) break;
    await tog.click({ force: true });
    await page.waitForTimeout(800);
  }
  const got = await detectTheme(page);
  if (got !== desired) log(`WARN: requested ${desired} theme but page looks ${got}`);
  return got;
};
