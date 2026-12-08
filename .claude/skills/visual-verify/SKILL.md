---
name: visual-verify
description: >-
  Use when you need to SEE, screenshot, preview, or visually QA how a page of the running Operators
  widget looks, connected as a specific wallet address or node operator (CSM, CSM_02 or CM), or in the
  disconnected/welcome state, which a plain headless browser can't reach (it has no wallet). Opens the
  running app (localhost or a remote URL), navigates any route, in dark/light theme, a mobile/desktop
  viewport, or cropped to one element, and captures a screenshot plus console/network errors. Can also
  run against a local anvil fork where the wallet signs real transactions, and find real operators in a
  given on-chain state. E.g. "show the dashboard as operator 4", "settings in dark mode", "the bond page
  on mobile", "screenshot the welcome screen", "the CM operator 5 settings", "add bond on the
  fork and show the success modal". NOT for: writing unit/e2e tests, debugging connector/wallet code,
  building UI features, or comparing against Figma. To decide WHERE a state can be verified (live,
  fork, mock page, not at all) use verify-where.
---

# Visual verification of the running app

Every meaningful page requires a connected wallet; a vanilla browser has no `window.ethereum` and only
shows the welcome screen. This skill uses **csm-dev-wallet**, a dev wallet extension that injects a
provider and connects as _any_ address or node operator without keys.

- **Live chains (Hoodi, mainnet): watch-only.** Renders every connected page, cannot sign or send.
- **Fork mode (`--fork`): signs.** Txs from any address work against a local anvil fork. See [references/fork.md](references/fork.md).

Deciding where a state can be reproduced: [verify-where](../verify-where/SKILL.md).

## Prerequisites

- A target app must be reachable: `http://localhost:3000` (`yarn dev`), another port or a remote instance (`--url http://127.0.0.1:3010`). The scripts do **not** start servers. Check first (`curl -sI <url>`). If it is down, ask the user, or start your own on a free port per [fork-setup](../verify-where/references/fork-setup.md#dev-server) and stop it when done.
- Chain is auto-detected from the app (`/runtime/window-env.js`). One deployment serves every module the SDK deploys on that chain (CSM, CSM_02, CM). Operator ids repeat across modules: `--module csm|csm02|cm` (default `csm`) says which module's operator `--operator N` is.
- `csm-dev-wallet` auto-installs into `.claude/skills/visual-verify/.cache/` on first run (kept out of `package.json`). `playwright` is reused from the repo; if Chromium is missing: `yarn playwright install chromium`.
- Sandboxed Bash needs `dangerouslyDisableSandbox: true` for localhost and Chromium.
- Shell: `V="node ..."` string shorthands break in zsh and fish (no word splitting). Use a function: `V() { node .claude/skills/visual-verify/scripts/verify.mjs "$@"; }`.

## Quickstart

```bash
V() { node .claude/skills/visual-verify/scripts/verify.mjs "$@"; }
V --operator 4 --route /                          # dashboard as CSM operator #4 (manager address resolved)
V --module csm02 --operator 0                     # CSM_02 #0 (not CSM #0)
V --module cm --operator 15 --role rewards --route /settings   # CM operator, as rewards address
V --address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 --route /keys   # raw address (no operator: app redirects to /create)
V --url http://127.0.0.1:3010 --operator 5        # other instance, chain auto-detected
V --operator 4 --viewport mobile --theme dark     # theme / viewport, combinable
V --operator 4 --selector '[data-testid="accountSectionHeader"]'   # crop one element
V --no-connect --route /                          # disconnected / welcome, also /test/* mock pages
V --address 0xe80efd4ba1e683dcb681715eefdfa741b99828e8 --select-prompt   # the mandatory "Choose a Node Operator" modal
V --operator 12 --headed --keep-open              # watch live, leave browser open
V --fork --operator 4 --route /bond/add           # tx-capable, local fork
V --fork --anvil-account 3 --survey-api http://localhost:3003 --flags icsApplyForm=true --route /type/ics-apply --timeout 120000   # signs messages (SIWE)
V --fork --anvil-account 2 --operator 486 --timeout 120000   # anvil account + pick operator 486 in the selection prompt
V --fork --operator 0 --url http://127.0.0.1:3010 --timeout 240000 --wait 60000       # mainnet fork: slow first load
V --operator 4 --flags '{"icsApplyForm":true}'    # feature-flag variant
```

`--timeout <ms>` = nav/ready waits (default 25s); `--wait <ms>` = settle before the screenshot (default 2500; use `--wait 60000` on a fork when data cards matter). `--signing prompt` behaves like approve headless (the tx is not left pending). `--cl-api <url>` points the app at a CL mock (`http://localhost:5052`). `--anvil-account`, `--survey-api`, mainnet fork: [references/fork.md](references/fork.md). Run scripts from the repo root. All flags: header of `scripts/verify.mjs`.

It prints `STATE` (url / connected / account / operator / operatorId / module / fork / signing), confirms the
requested `module#id` is active, a **page-health** line (console errors, exceptions, failed/4xx/5xx requests), and a
screenshot path. **Read the PNG.** `health.total > 0` flags a broken page that looks fine, but on Hoodi it is never 0 (baseline noise below): look for anything else. A failed run
saves `FAILED-*.png` of where it got stuck. `HTTP 429` on `/api/rpc` right after `find-operators` scans is the
proxy rate limiter, not an app bug. Baseline noise on Hoodi from localhost: Next `legacyBehavior` warning, CORS/`ERR_FAILED` on `gateway.pinata.cloud`, `keys-api-hoodi…/v1/keys/find`, sometimes `wq-api-hoodi…`; judge health by what exceeds that.

**`--operator N` guarantees `module` operator N is displayed.** Addresses often control several operators
(across modules too); connecting pins only the address, so the script pre-seeds the app's operator pick, then
verifies it from the app's cache (the UI names CSM and CSM_02 operators alike, `CSM#0`), or errors listing
what is available. `--address` alone has no specific operator: a selection prompt gets its first row.

Default output `.cache/shots/<module>-<tag>.png` (`app-` when disconnected) (tag includes fork, theme, viewport, selector); override with `--out path.png`.

`--json`: one object on stdout (logs on stderr): connection, `state`, screenshot, `health`, `diagnostics`. Failure: `{ "ok": false, "error" }`, non-zero exit.

## Finding operators

Pick real operators in a given on-chain state (reads contracts only):

```bash
node .claude/skills/visual-verify/scripts/find-operators.mjs --url <app> [--module csm|csm02|cm] --with <state>[,<state>] [--limit N] [--json]
```

Output: `#id [TYPE] manager=0x… <matched numbers>`; TYPE appears only when a bond-tier or `type:` state is loaded. Connect with `verify.mjs --module <same> --operator <id>`.

- RPC: default is the app's `/api/rpc` proxy (batches of 20, no multicall3). It serves every deployed module but is rate limited (`RATE_LIMIT` per 60s: 60 in `.env.example`, check `.env.local`; at 60 a CSM `--counts` or bond-tier scan, ~170 requests, trips it).
- Prefer `--rpc http://127.0.0.1:8547 --chain 560048` when a fork is up: same state until mutated, batches of 100, no limiter.
- `--list-states` prints every state and how it is derived; `--counts` prints operators per state. Several `--with` states are ANDed.
- Not derivable (needs CL, IPFS or Keys API): claimable rewards, slashed, exit-requested, per-key status, strikes.
- `--module` defaults to `csm`.
- Locks: `locked-bond` = active lock, `expired-lock` = past its `until` ("Unlock bond"). Locks expire over time, so re-check: live Hoodi (Nov 2026) has no active lock; `expired-lock`: csm #4, #242, csm02 #4.
- `--module all [--min-modules N] [--json]`: addresses with operators in >=N modules (default 2), each `module#id(roles)`. All of them show in one app (selection modal, switcher). Live Hoodi: `0xe80efd4ba1e683dcb681715eefdfa741b99828e8` = csm#0(rewards), csm#473, csm#474, csm02#0.
- Zero live matches and fork recipes: [verify-where states](../verify-where/references/states.md).

`operators.mjs` (`--module`, `--id N` for details, `--multi` for multi-operator addresses only) lists one module's operators for a quick overview.

## Custom multi-step flows

```js
import { connectAs, ensureOperator, readState, settle } from './lib.mjs';

const { context, wallet, page } = await connectAs({
  operatorId: 0,
  module: 'csm02',
  route: '/settings',
});
await ensureOperator(page, 0, 'csm'); // in-app switch: writes the app's pick + reloads
await wallet.switchAccount(page, '0xbA99F374C20A3475De737B466ee68Ad9C38c26AF'); // app reacts live (3 operators: prompt opens)
await settle(page);
console.log(await readState(page)); // { url, connected, account, operator, operatorId, module }
await context.close();
```

`connectAs({ operatorId, module, address, route, fork, signing, ipfs, flags, … })` returns `context`, `page`, `wallet`.
Helpers: `ensureOperator(page, id, module)` (throws if the address doesn't manage it, leaving the selection prompt open), `resolveOperatorSelection(page)` (first row), `currentOperator` (`{operator, module}`), `currentOperatorId`, `readState`, `settle`,
`connectModal`, `confirmOperatorIfAsked`, `siweSignIn` (click "Sign in", return the SIWE token), `parseModule`. Key `wallet` methods: `switchAccount`, `switchNetwork`,
`disconnect`, `selectOperator(page, id, role)`, `refreshOperators(page, chainId, module)`, `getOperator`.
Full controller API, raw `wallet_test*` RPCs, and a dev-browser fallback: [references/advanced.md](references/advanced.md).
Tx flows (success, reject, error): `scripts/examples/fork-add-bond.mjs`. SIWE flow: `scripts/examples/siwe-ics-apply.mjs`. `.claude/skills` is write-denied to Bash: put custom scripts in the scratchpad and import `lib.mjs` by absolute path. How connecting works: comments in `scripts/lib.mjs`.

## Key app facts

- One chain per deployment (Hoodi 560048 or mainnet, auto-detected), all modules deployed there; RPC proxy `<origin>/api/rpc` resolves operators. Differences: [environments](../verify-where/references/environments.md).
- The active module is the selected operator's. Operators show as `CSM#N` (CSM and CSM_02 alike, told apart by the type tag, e.g. `0x02`) or `CM#N`.
- Testids: `accountSectionHeader`, `connectBtn` (disconnected; also on form submit buttons); account popover `disconnectBtn`, `connectedAddress`; sidebar footer switcher `nodeOperatorHeader` (desktop only, absent on mobile and for wallets without operators), its popover rows `switchModalOperatorRow` (other operators, whole row clickable); selection modal `selectOperatorModal` (loader `selectOperatorModalLoader`), rows `selectModalOperatorRow` (whole row clickable). The pick is cached in localStorage `sm-no-<checksummed address>` = `{"id":"<id>","module":"CSM|CSM_02|CM"}`; clearing `sm-` keys re-shows the modal.
- Routes are plain Next.js paths: `/`, `/keys`, `/bond/add`, `/bond/claim`, `/bond/unlock`, `/settings` (+ `/settings/roles`, `/inbox`, …), `/type`, `/operators`, `/create`, `/test/*` mocks; full list in `pages/`. Pages that need an operator redirect to `/create` when the address has none.

## Troubleshooting

- **Welcome screen / never connects**: wrong chain, or the connect modal changed. Re-run `--headed`, check testids. `ECONNREFUSED` / blank page: dev server down.
- **Slow first load**: dev server cold-compiles; navigation retries 3 times. Still "never became ready" on a live app means the server is stuck: restart it. With `--fork` it is usually a cold fork (welcome screen + spinner): re-run with `--timeout 120000`. Open the `FAILED-*.png`: a Next error overlay means an app error, not a slow server.
- **Operator resolve fails**: `/api/rpc` unreachable, rate limited, or id absent in that module on this chain (forgot `--module`?); try `operators.mjs` / `find-operators.mjs`.
- **"Operator <module>#N is not available for 0x…"**: the connected address (`--address`, `--anvil-account`) doesn't manage it; the error lists what the prompt or app shows.
- **Fork: "unreachable" / wrong chain**: start it per [fork-setup](../verify-where/references/fork-setup.md). **"Could not load csm operator"** on a cold mainnet fork: re-run.
