---
name: verify-where
description: >-
  Use BEFORE verifying a change, to decide where and how each state can be checked, and what cannot.
  Triggers: "how can I verify/test/check this change", "reproduce state X", "can this be checked on
  testnet/fork", "I need an operator with locked bond / penalty / queued keys / ...", planning
  verification of a UI change, choosing between live Hoodi, anvil fork, /test mock pages, unit test or
  asking the user. Outputs a per-state plan (lane + exact commands + known blind spots). For driving the
  browser itself use visual-verify; for e2e conventions see tests/CLAUDE.md.
---

# Where to verify a state

Four lanes. Pick the cheapest lane that really exercises the changed code, per state. Exact commands per state:
[references/states.md](references/states.md). Bringing up fork + dev server, local survey-api, cleanup: [references/fork-setup.md](references/fork-setup.md).
Deployment/chain/module/flag differences, CSP, feature flags, TBD list: [references/environments.md](references/environments.md).
Browser driving (screenshots, wallet, flags): [visual-verify](../visual-verify/SKILL.md). E2E rules: [tests/CLAUDE.md](../../../tests/CLAUDE.md).

## Decision procedure

1. List the states the change renders (data states, roles, module, flags, viewport/theme, tx outcomes).
2. For each state, ask in order:
   1. Pure presentation / branching on props? Mock page (C) or a unit test, if one exists.
   2. Does an operator in that state exist on live Hoodi? `find-operators --counts` / `--with` (A). Prefer real data. Scan with `--rpc <fork>` when a fork is up: the app proxy is rate limited.
   3. Reachable by on-chain mutation? Fork (B). Best: pick a real operator close to the state (A), then mutate it.
   4. Needs Keys API, VEBO, IPFS trees, SIWE for real operators, a real wallet or mainnet txs? Not verifiable by an agent (D). SIWE for an anvil account (ICS apply, surveys, IDVTC members/dkg): B with a local survey-api. CL key statuses for fork keys: B via the CL mock.
3. Does the state depend on chain, module, flags or `IS_PROD` (mainnet-only UI, test-env banner, surveys CSM family / ICS apply CSM, module of the operator)? One app serves every module; check environments.md for the env to start.
4. State the plan before running: per state, lane + command. Mark every D item explicitly.
5. Run. Read screenshots and the page-health line.
6. Clean up: stop only what you started, revert snapshots ([fork-setup STOP](references/fork-setup.md#stop--cleanup)).
7. Final report: what was verified where, and what was NOT (D list), so the user can cover it.

## Lanes

| Lane                                       | What                                                                                        | Tooling                                                           | Good for                                                                                                                                                        | Blind spots                                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **A. Live Hoodi/mainnet, read-only**       | Real chain + real off-chain APIs, watch-only wallet                                         | `visual-verify/scripts/verify.mjs`, `find-operators.mjs`          | States existing on chain now. **Only source** of real CL-derived states (exited/withdrawn/slashed keys, key statuses), real strikes, real rewards trees/history | No txs. Rare states have 0 matches (see `--counts`)                                                               |
| **B. Fork: mutate, then view or transact** | anvil fork of live Hoodi; keeps live state, so combine A+B: find real operator, then mutate | `yarn fork`, `cast` impersonation, UI tx via `verify.mjs --fork`  | Bond, penalties, keys add/remove/deposit, role proposals, claimers, share limit, new operators, real tx flows and tx result UI, SIWE with an anvil account      | Off-chain APIs stay real (see caveats)                                                                            |
| **C. Mock pages `/test/*`**                | Seeded React Query cache, no chain                                                          | `visual-verify` `--no-connect --route '/test/<page>'`             | Many data variants of one view, layout edge cases, math/option logic                                                                                            | Seeded only; unseeded queries hit real SDK/RPC; no txs. Routes: [states.md](references/states.md#mock-pages-test) |
| **D. Not agent-verifiable**                |                                                                                             | Structural review, unit test (non-SDK code only), or ask the user | See list below                                                                                                                                                  |                                                                                                                   |

### Lane B caveats

- Fork inherits live state: real operators and balances are there. Operators created on the fork have no off-chain data.
- Snapshots are node-wide. Other agents share the fork. `cast rpc evm_snapshot` before, `evm_revert <id>` after. Reverting drops everyone's later changes.
- `reportRewards` warps time to the next frame (wall-clock countdowns skew) and uses a FAKE strikes root/CID (`mock-strikes-<refSlot>`): strikes UI breaks afterwards. Needs IPFS (kubo API `IPFS_API_URL`).
- `setGateAddrs` pins a tree to IPFS. The app must read the local gateway or it falls back to GitHub trees that do not match: `verify.mjs --ipfs http://127.0.0.1:8080/ipfs/`.
- Off-chain stays real: CL API, Keys API, fees-monitoring, surveys API. Fork-minted keys: no CL status (stay ACTIVATION_PENDING after deposit) unless the CL mock sets one ([fork-setup](references/fork-setup.md#cl-mock)), not in keys-api, no fee-recipient alerts.
- `personal_sign` / typed data work only for accounts the fork holds keys for (`eth_accounts`: anvil default mnemonic, or `WALLET_SECRET_PHRASE` under compose) AND only with `verify.mjs --anvil-account [index]`. Not for arbitrary operators. `eth_sendTransaction` works for any address.
- SIWE with an anvil account: local survey-api + anvil account as (or taking over) an operator: [fork-setup](references/fork-setup.md#local-survey-api--siwe).
- Mainnet fork (`DEFAULT_CHAIN=1`): views and txs on real operators of CSM, CM and CSM_02; slow first load (`--wait 60000`); flag defaults ON.
- `yarn fork` first, `cast` as fallback (fork-setup). `IS_PROD=true` ignores `lido-user-config`, so `--fork` cannot point the app at the fork; `yarn start` builds also block browser-side `127.0.0.1` via CSP: use server `EL_RPC_URLS_<chain>` (environments.md).
- Feature flags: environments.md. On Hoodi `icsApplyForm`, `surveysSetupEnabled`, `seedDepositBanners` are OFF by default: `verify.mjs --flags` (any chain, `IS_PROD` unset).

### Lane D: not verifiable by an agent

- SIWE-gated content for REAL operators' data on the real API (their keys are not on the fork).
- IDVTC flows needing IPFS-pinned gate trees (`setGateAddrs`) without kubo. Members/dkg themselves are B: take over a live IDVTC operator ([fork-setup](references/fork-setup.md#anvil-account-as-operator-hoodi-fork)).
- Live surveys CTA while the quarterly window is closed (window was Sep 17-Oct 7 2026, next about Dec 17). The banner view renders on `/test/dashboard` (C). Possibly doable by faking the clock with Playwright `page.clock` in a driver script (`getSurveyDates` uses the client `new Date()`); untested.
- Real wallet UX (Ledger, WalletConnect, mobile wallets, wallet-specific errors).
- Live mainnet txs (a mainnet fork covers the rest, see environments.md).
- Live superapp deployments: URLs not known here; ask the user.
- Prod-only links, CSP behavior.
- Keys API data for fork-minted keys; exit-requested keys for a NEW operator (no VEBO simulation). CL statuses for them: B via the CL mock.
- Strikes: cannot be created; after `reportRewards` they are fake.
- Claimable rewards for fork-created operators (real IPFS trees do not contain them) unless `reportRewards` + local IPFS is run.
- Wall-clock-dependent UI after a time warp; behavior of off-chain services themselves.

For D items: say so, then offer structural review, a unit test (non-SDK code only), or a user checklist. Unsupported wallet types (WalletConnect, Safe, AA): TBD list in environments.md.
