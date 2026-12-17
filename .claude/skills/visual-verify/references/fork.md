# Fork mode (tx-capable)

Run against a local anvil fork. The wallet sits on network 31337 and impersonates any address, so real txs work. Start the fork and dev server: [verify-where fork-setup](../../verify-where/references/fork-setup.md).

```bash
node .claude/skills/visual-verify/scripts/verify.mjs --fork --operator 4 --route /bond/add
```

## Flags

- `--fork [rpcUrl]`: bare = `127.0.0.1:<HOODI_PORT|MAINNET_PORT>` from `fork.env` (fallback 8547/8545). Other chains need an explicit URL. Fails fast if the fork is down or on the wrong chain id.
- `--signing approve|reject|error|prompt`: fork only, default `approve`. Ignored with a warning on live chains.
- `--ipfs <gatewayUrl>`: seeds `lido-user-config.ipfsGateways`. Needed after `yarn fork setGateAddrs` (e.g. `http://127.0.0.1:8080/ipfs/`).
- `--flags '{"icsApplyForm":true}'` or `k=v,k2=v2`: written to localStorage `lido-feature-flags` (works with or without fork; ignored by the app when the deployment's default chain is Mainnet).
- `--module csm|csm02|cm`: which module `--operator N` belongs to (default `csm`). All deployed modules are served by the one app.
- `--anvil-account [index]`: fork only, default 0. Connects as `eth_accounts[index]` of the fork with wallet account source `{type:'anvil', index}`, required for `personal_sign` / typed data. Cannot combine with `--address`. Combine with `--module M --operator N` when the account manages several operators: the app's pick is seeded to N (without it, the selection prompt's first row). Anvil accounts hold 10000 ETH on a fresh fork. Verified through the CLI and `connectAs` (personal_sign, SIWE, eth_sendTransaction).
- `--survey-api <url>`: seeds `lido-user-config.surveyApiUrl` (dev builds only; precedence in [environments](../../verify-where/references/environments.md#survey-api-url)). Reload after change.
- `--timeout <ms>`: nav/ready waits, default 25s; use `120000` on a cold Hoodi fork. `--wait <ms>`: settle before the screenshot, default 2500; on a Hoodi fork data cards can take up to ~60s (cold fork, `/bond` rewards history): use `--wait 60000` when cards matter, else skeletons.
- `--json` and the STATE line include `fork`, `signing`, `accountSource`, `surveyApiUrl`.

`--operator N` is resolved from the fork, so fork-created operators work.

## Scripted txs

`verify.mjs` never submits a form: tx outcomes (success, reject, error, pending) need a driver script. `scripts/examples/fork-add-bond.mjs`: `connectAs({ fork: true, signing, operatorId })`, then drive the form, then wait for and click "Continue" in the "Confirm your Node Operator" modal (it opens seconds after submit, once the tx is prepared; `confirmOperatorIfAsked(page)` alone can miss it). Approve completes ~20s later with a success modal; reject shows "Transaction Failed / User denied the transaction signature".

```bash
node .claude/skills/visual-verify/scripts/examples/fork-add-bond.mjs --signing reject   # shot lands in .cache/shots; --out <path> overrides
```

SIWE: `siweSignIn(page)` clicks "Sign in" and returns the token (`Bearer <jwt>`, from sessionStorage `siwe-token-<address>`). Example `scripts/examples/siwe-ics-apply.mjs` (sign in, ICS form renders, `--submit`, `GET /ics/status`); needs a local survey-api ([fork-setup](../../verify-where/references/fork-setup.md#local-survey-api--siwe)).

`connectAs` also takes `{ fork, signing, ipfs, flags, anvilAccount, operatorId, module, surveyApiUrl, timeout }` and returns `fork` and `signing`; run scripts from the repo root (playwright/viem/SDK resolve from cwd); `parseModule` accepts `csm|csm02|csm_02|cm`.

## How it works

1. Wallet set up on network 31337 with `signingMode`; `chrome.storage.session.anvilForkedFrom = <app chain>` is set via the service worker (the wallet only detects it from its popup otherwise, and the dapp would see chain id 0x7a69).
2. Init script seeds `lido-user-config` (`rpcUrls[chain] = fork`, optional `ipfsGateways`) and `lido-feature-flags`, merged with existing values.
3. Connection seeded with the app chain id (not 31337).
4. After first load: `wallet.setRpcUrl(page, 31337, fork)`, `wallet_testSetNetwork {chainId: 31337}`, reload.
5. Operators: `wallet.refreshOperators(page, appChain, module, forkUrl)`; the app's pick `sm-no-<address>` is seeded to `{id, module}` before the reload.

## Caveats

- Snapshot before mutating, revert after: `cast rpc evm_snapshot --rpc-url <fork>` / `evm_revert <id>`. Snapshots are node-wide.
- `personal_sign` / `eth_signTypedData` only work for accounts the fork holds keys for (`eth_accounts`: anvil default mnemonic, or `WALLET_SECRET_PHRASE` under compose) AND only with `--anvil-account` (SIWE flows: ICS/IDVTC apply, surveys). `eth_sendTransaction` works for any address.
- Mainnet fork: slow first load (SDK unlimited event range), use `--wait 60000 --timeout 240000`. The wallet's `refreshOperators` has a hardcoded 30s RPC timeout: a cold fork can fail "Could not load csm operator #N", re-run (lib retries 4x). Flags fixed. Setup: [fork-setup](../../verify-where/references/fork-setup.md#mainnet-fork).
- Off-chain stays real: CL API, Keys API (CORS errors on `127.0.0.1` are expected noise), surveys. Fork-minted keys have no CL status unless the CL mock sets one ([fork-setup](../../verify-where/references/fork-setup.md#cl-mock); point the app at it with `--cl-api http://localhost:5052`, or `connectAs({ clApiUrl })`).
- `reportRewards` creates a fake strikes root (strikes UI breaks) and warps time.
- Wallet helpers on 31337 other than `refreshOperators` with an explicit RPC URL are unsupported.
- `yarn fork <module> <chain> <command> [args]` (`--rpc` overrides the `fork.env` port) first for mutations, cast as fallback. If `node_modules` has a linked (yalc) SDK, do not run `yarn install`; use cast or the UI.
- Default shot name carries `fork` (and `fork_<signing>` unless approve), so fork shots do not overwrite live ones.
