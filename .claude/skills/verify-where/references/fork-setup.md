# Fork + dev server setup

Verify first, start second: `cast chain-id --rpc-url http://127.0.0.1:8547` and `curl -sI <app url>` (default `http://localhost:3000`). Other agents may already run them; do not stop what you did not start. Scripts need `node_modules` (`yarn install`) in this checkout.

## Sandbox

Anything touching `127.0.0.1` (dev server, anvil, cast) or launching Chromium needs `dangerouslyDisableSandbox: true` in the Bash tool. Writes under `.claude/skills` are denied to Bash: use Edit/Write. Custom driver scripts go to the scratchpad and import `lib.mjs` by absolute path.

## Fork (anvil)

Ports live in `fork.env`: `MAINNET_PORT=8545`, `HOODI_PORT=8547`. One fork per network serves CSM, CSM_02 and CM.

```bash
docker compose --env-file fork.env --profile hoodi up -d --wait      # fork, uses .env.local EL_RPC_URLS_560048 + WALLET_SECRET_PHRASE
docker compose --env-file fork.env --profile ipfs up -d --wait       # kubo: API 5001, gateway 8080
docker compose --env-file fork.env --profile cl up -d --wait         # CL mock on 5052 (see CL mock)
docker compose --env-file fork.env --profile hoodi down
```

Other profiles: `tunnel` (cloudflared URLs for a deployed https app), `qa` (QA panel on 5050), `stack` = hoodi + ipfs + cl + tunnel + qa. The compose project name is fixed (`csm-widget-forks`): containers are shared with every checkout of this repo and of csm-widget. Check `docker compose --env-file fork.env ps` before starting or stopping.

Compose needs `WALLET_SECRET_PHRASE` in `.env.local`. Without it, or without docker, run anvil directly (as a background task):

```bash
anvil -f "$(grep '^EL_RPC_URLS_560048=' .env.local | cut -d= -f2 | cut -d, -f1)" --host 127.0.0.1 --port 8547 --chain-id 560048
```

`--chain-id 560048` keeps the app's chain id. A cold Hoodi fork is slow on first reads: pass `--timeout 120000` to the first `verify.mjs --fork` / `connectAs` runs. Accounts the fork holds keys for (`eth_accounts`; the only ones that can `personal_sign`, e.g. SIWE) come from `--mnemonic` when given (compose passes `WALLET_SECRET_PHRASE`), else anvil's default test mnemonic. The dev wallet signs for them only via `verify.mjs --anvil-account [index]`.

### Mainnet fork

Needs `EL_RPC_URLS_1` in `.env.local`. Recipe carried over from csm-widget (worked there 2026-10-13); not re-run here.

```bash
anvil -f "$(grep '^EL_RPC_URLS_1=' .env.local | head -1 | cut -d= -f2 | cut -d, -f1)" --host 127.0.0.1 --port 8545 --chain-id 1   # background task
DEFAULT_CHAIN=1 PORT=3010 yarn dev                                                                                               # background task
node .claude/skills/visual-verify/scripts/find-operators.mjs --rpc http://127.0.0.1:8545 --chain 1 --module csm --with has-keys --limit 3
node .claude/skills/visual-verify/scripts/verify.mjs --url http://localhost:3010 --fork --operator 0 --route / --json --timeout 240000 --wait 60000
```

- Compose alternative: `docker compose --env-file fork.env --profile mainnet up -d --wait`. Compose forks `EL_RPC_URLS_1`, so never point `EL_RPC_URLS_1` at the fork in `.env.local`.
- Second server in one checkout shares `.next`: prefer a worktree ([environments](environments.md#env-per-server)).
- Slow first load (SDK unlimited event range). Default 2.5s wait screenshots skeleton cards: use `--wait 60000`.
- On a cold fork the dev wallet's operator load can time out: re-run (each try warms the lazy fork).
- Health noise: `keys-api.lido.fi` CORS from a localhost origin.
- The mainnet app shows CSM, CM and CSM_02 together; flag defaults are ON there, `--flags` still works (dev, `IS_PROD` unset).

## Dev server

`yarn dev` = `node server.mjs` on `localhost:${PORT:-3000}`. The scripts never start servers. If you start your own (3000 taken or a different env), use `PORT=3010 yarn dev` (`-p`/`-H` are ignored), pass `--url http://localhost:3010`, and stop it at the end. localStorage is per origin, so keep one spelling (`localhost` vs `127.0.0.1`) per run.

One app serves every module; no separate CM server. Do not edit `.env.local` or restart the shared server.

## Point the app at the fork

- `verify.mjs --fork` does it all: wallet on network 31337 (impersonates any address), seeds `lido-user-config` with `rpcUrls[<chain>]=<fork>`, reads operators from the fork. Details: [visual-verify fork notes](../../visual-verify/references/fork.md).
- Manual: `/qa-config` or localStorage `lido-user-config` = `{"rpcUrls":{"560048":"http://127.0.0.1:8547"},"clApiUrls":{},"ipfsGateways":["http://127.0.0.1:8080/ipfs/"]}`, then reload.
- Needs `IS_PROD` unset (`qaToolsEnabled`): with `IS_PROD=true` the user config is ignored. Browser-side `127.0.0.1` URLs work on dev only (no CSP); on `yarn start` builds set server `EL_RPC_URLS_560048` to the fork, or use the tunnel profile's https URLs.

## Mutating

```bash
RPC=http://127.0.0.1:8547
SNAP=$(cast rpc evm_snapshot --rpc-url $RPC | tr -d '"')
# ... mutate ...
cast rpc evm_revert "$SNAP" --rpc-url $RPC
```

- Snapshot discipline: snapshots are node-wide; a revert wipes every other agent's later changes and invalidates later snapshots. Ids are single-use (revert consumes it, take a new one to continue).
- Under fish, `$(...)` and quoting differ from bash, and string variables holding commands are not word-split (zsh too): use shell functions or `bash -c`. A malformed snapshot command silently leaves no snapshot. Check `echo $SNAP` is non-empty.
- Never leave the shared fork mutated without telling the user.

## `yarn fork`

```bash
yarn fork <csm|csm_02|cm> <hoodi|mainnet> <command> [args]   # --rpc <url> | --host | --port override; args starting with [ or { are JSON
yarn fork csm hoodi addBond 12 3
yarn fork help                                                 # every command with args + example
```

`tests/scripts/fork.ts`. Module picks the contract set (case and `_` ignored). Does not start anvil; fails with the compose command if nothing answers. Commands: snapshot, revert [id], addBond, addKeys, depositKeys, fundTokens, grantRole, removeKeys, proposeManager, confirmManager, proposeReward, confirmReward, setRewardsClaimer, reportPenalty, settlePenalty, reportRewards, setGateAddrs, setShareLimit, createCuratedOperator, createPermissionlessOperator, claimGateCurve, createOperatorGroup, enableTopUpAllocation. Some need module contracts (`tests/shared/contracts/commandsHelp.ts` `needs`): createPermissionlessOperator CSM/CSM_02, claimGateCurve CSM (ICS/IDVTC), setGateAddrs CSM/CM (CSM_02 has no gates), createCuratedOperator/createOperatorGroup/enableTopUpAllocation CM. `yarn qa-panel` is a web UI over the same commands.

`createPermissionlessOperator <addr> [keys]` (keys default 1) prints the new id as the last line with `yarn -s fork` (plain `yarn` appends `Done in …`). The CLI does not enforce `needs`: a module without the contract fails with `No <contract> address for module …`, except `setGateAddrs` on CSM_02, which pins to IPFS first. A bare `fetch failed` from `setGateAddrs` / `createCuratedOperator` / `reportRewards` means kubo is not up (`IPFS_API_URL`, profile `ipfs`). Prefer `yarn fork`; `cast` is the fallback:

```bash
cast rpc anvil_impersonateAccount <addr> --rpc-url $RPC
cast rpc anvil_setBalance <addr> 0x56BC75E2D63100000 --rpc-url $RPC
cast send <contract> "<sig>" <args> --from <addr> --unlocked --rpc-url $RPC
```

Contract addresses: `MODULE_CONFIG` from `@lidofinance/lido-csm-sdk`.

## IPFS

- `reportRewards`, `setGateAddrs` and `createCuratedOperator` pin merkle trees to kubo (`IPFS_API_URL`, default API `http://127.0.0.1:5001`).
- The app must fetch from the local gateway (`--ipfs http://127.0.0.1:8080/ipfs/` or `ipfsGateways` in `lido-user-config`; `{cid}` placeholder supported), else the SDK falls back to GitHub trees that do not match.

## CL mock

`yarn cl-mock` (`tests/scripts/cl-mock/cli.ts`, or the `cl` compose profile on 5052): a CL API that answers listed pubkeys with a fixed status and proxies the rest to `CL_API_URLS_<chain>` from `.env.local`.

No extra infra (check `lsof -tiTCP:5052 -sTCP:LISTEN` first). Worked 2026-11-27: SLASHED on a fork-created, fork-deposited CSM key rendered "Exiting · Slashed" on `/keys`.

```bash
yarn cl-mock start --port 5052 --chain hoodi                                                            # background task; stop it when done
yarn cl-mock set <ACTIVATION_PENDING|ACTIVE|EXITING|SLASHED|WITHDRAWAL_PENDING|WITHDRAWN> <pubkey...>   # also: remove, list, reset
F csm depositKeys 1                                                                                     # the key must be deposited for the app to ask the CL
cast call <module> "getSigningKeys(uint256,uint256,uint256)(bytes)" <noId> <startIndex> 1 --rpc-url $RPC   # pubkey
```

Statuses live in `cl-mock.json` in the cwd (shared by every server started from this checkout). Point the app at it: `lido-user-config.clApiUrls = {"560048":"http://localhost:5052"}` (or `/qa-config` CL API URL), reload after each change. With `verify.mjs`: `--fork --cl-api http://localhost:5052` (or `connectAs({ clApiUrl })`); re-run after each status change. Keys API and VEBO stay real.

## After `reportRewards`

Time is warped to the next frame, strikes root/CID are fake (`mock-strikes-<refSlot>`), countdowns skew. Revert the snapshot when done.

## Anvil account as operator (Hoodi fork)

Gives a signing-capable (`--anvil-account`) operator. Snapshot first. Both routes re-run here 2026-11-27: create (yarn fork CSM and CSM_02, cast CSM), takeover (cast CSM #4, yarn fork CM #2), viewed with `--anvil-account`. A random-key operator enters the queue with 1 depositable key, which changes the live-zero depositable/queued states for every agent on the fork ([states.md](states.md#keys-and-queue)).

Create, with yarn fork (anvil account index 1 = `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`; the last output line is the new operator id; `csm_02` works too, CM has no permissionless gate: take over instead):

```bash
yarn -s fork csm hoodi createPermissionlessOperator 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 1
node .claude/skills/visual-verify/scripts/verify.mjs --fork --anvil-account 1 --operator <id> --timeout 120000   # + the visual-verify module selector for non-CSM ids
```

Create, with cast. Addresses are the SDK `MODULE_CONFIG` for Hoodi CSM (`@lidofinance/lido-csm-sdk` 4.0.0-alpha.3): permissionless gate `0xd7bD8D2A9888D1414c770B35ACF55890B15de26a`, accounting `0xA54b90BA34C5f326BC1485054080994e38FB4C60`, CSModule `0x79CEf36D84743222f37765204Bec41E92a93E59d`. Re-check after SDK bumps.

```bash
RPC=http://127.0.0.1:8547; ACC=$(cast rpc eth_accounts --rpc-url $RPC | tr -d '[]" ' | cut -d, -f1)
G=0xd7bD8D2A9888D1414c770B35ACF55890B15de26a; A=0xA54b90BA34C5f326BC1485054080994e38FB4C60
C=$(cast call $G "CURVE_ID()(uint256)" --rpc-url $RPC)
V=$(cast call $A "getBondAmountByKeysCount(uint256,uint256)(uint256)" 1 $C --rpc-url $RPC | cut -d' ' -f1)   # strip cast's " [..]" suffix
cast send $G "addNodeOperatorETH(uint256,bytes,bytes,(address,address,bool),address)" 1 0x$(openssl rand -hex 48) 0x$(openssl rand -hex 96) "($ACC,$ACC,false)" 0x0000000000000000000000000000000000000000 --value $V --from $ACC --unlocked --rpc-url $RPC
echo $(( $(cast call 0x79CEf36D84743222f37765204Bec41E92a93E59d "getNodeOperatorsCount()(uint256)" --rpc-url $RPC) - 1 ))   # new operator id
```

Or take over an existing operator (any CSM operator, e.g. a live IDVTC one from `find-operators --module csm --with type:CSM_IDVTC`). Impersonate the manager first, then `--from $M --unlocked`:

```bash
RPC=http://127.0.0.1:8547; CSM=0x79CEf36D84743222f37765204Bec41E92a93E59d; ID=4
ACC=$(cast rpc eth_accounts --rpc-url $RPC | tr -d '[]" ' | cut -d, -f3)   # anvil account index 2
M=$(cast call $CSM "getNodeOperatorManagementProperties(uint256)((address,address,bool))" $ID --rpc-url $RPC | tr -d '()' | cut -d, -f1)
cast rpc anvil_impersonateAccount $M --rpc-url $RPC; cast rpc anvil_setBalance $M 0x56BC75E2D63100000 --rpc-url $RPC
cast send $CSM "proposeNodeOperatorManagerAddressChange(uint256,address)" $ID $ACC --from $M --unlocked --rpc-url $RPC
cast send $CSM "confirmNodeOperatorManagerAddressChange(uint256)" $ID --from $ACC --unlocked --rpc-url $RPC
```

Or `yarn fork <module> hoodi proposeManager $ID $ACC` then `confirmManager $ID` (any module).

Then `verify.mjs --fork --anvil-account 2 --operator $ID --timeout 120000`. An anvil account that manages several operators (possibly across modules) gets the "Select Node Operator" prompt: `--operator N` picks N. Without `--operator` the prompt auto-picks the first row.

Anvil accounts hold 10000 ETH on a fresh fork: no funding needed. A non-anvil address: `cast rpc anvil_setBalance <addr> 0x56BC75E2D63100000 --rpc-url $RPC`.

## Local survey-api + SIWE

Worked on csm-widget 2026-10-13 (ICS apply sign-in + submit, surveys sign-in + sections, IDVTC members sign-in + list, anvil account on a Hoodi fork); not re-run here. Repo `~/projects/lido/csm-survey-api` (pnpm 11 via corepack; `start:dev` = prisma migrate deploy + nest watch; no seed).

```bash
cd ~/projects/lido/csm-survey-api && docker compose -f docker-compose.dev.yml up -d postgres   # NAMED service only, 5432, postgres/postgres
mkdir -p $TMPDIR/pnpmbin && corepack enable --install-directory $TMPDIR/pnpmbin pnpm        # once: `start:dev` re-invokes bare `pnpm`
PATH=$TMPDIR/pnpmbin:$PATH EL_RPC_URLS=http://127.0.0.1:8547 DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:5432/postgres?schema=public' IDVTC_ICS_CHECK_ENABLED=false IDVTC_OPERATOR_CHECK_ENABLED=false PORT=3003 corepack pnpm start:dev   # background task, dangerouslyDisableSandbox
node .claude/skills/visual-verify/scripts/examples/siwe-ics-apply.mjs --url http://localhost:3010 --anvil-account 3 --submit   # ICS apply end to end
node .claude/skills/visual-verify/scripts/verify.mjs --url http://localhost:3010 --fork --anvil-account 2 --operator <id> --timeout 120000 --survey-api http://localhost:3003 --flags surveysSetupEnabled=true --route /surveys   # Sign in card; clicking needs a driver (siweSignIn)
```

- Compose caveats: `container_name: postgres` is global (check `docker ps` first; an existing healthy one is fine to reuse). `${ANVIL_FORK_URL:?}` in the compose file must be set even for postgres-only (it is, in the repo's `.env`). Its `anvil` service binds 8545 (the widget `MAINNET_PORT`): always name the service, never bare `up`.
- DB: `postgres` (the compose default `POSTGRES_DB` is `master`, also present; both work). The DB keeps rows across runs and is shared with other agents: an account that already submitted ICS apply shows the status page, not the form. Use a fresh anvil index per submit.
- Inline env wins over the repo's `.env`. Required: `CHAIN_ID` (1|560048; `.env` has 560048), `EL_RPC_URLS`, `JWT_SECRET`, `DATABASE_URL`. Boot fails if the RPC chain id differs from `CHAIN_ID`.
- CORS: `CORS_WHITELIST_REGEXP` unset = any origin. SIWE: `chainId` must equal `CHAIN_ID`; domain checked only if `SIWE_ALLOWED_DOMAINS` is set. Auth throttle 10 req/60s per IP (429), tunable `AUTH_THROTTLE_LIMIT` / `AUTH_THROTTLE_TTL`.
- Operator access: JWT address must equal the operator's on-chain manager or reward address (read through the RPC, i.e. the fork), cached 60s. Make the account an operator first (above).
- IDVTC ICS check fetches trees only from ipfs.io/pinata/GitHub: keep it disabled on a fork.
- Widget side: SIWE message domain = `location.host`, uri = `location.origin`, chainId = the server chain via `useDappStatus` (`modules/siwe/use-siwe.ts`): 560048 even though the wallet sits on 31337. Token lands in sessionStorage `siwe-token-<address>` (`modules/siwe/siwe-auth-provider.tsx`).
- `verify.mjs` never clicks. The sign-in click is `siweSignIn(page)` from `lib.mjs`; full example `scripts/examples/siwe-ics-apply.mjs`.
- `/type/ics-apply` needs no operator, but the account must NOT be in the ICS tree (else ProofStatus replaces the form). Socials are optional: an empty submit succeeds (`GET /ics/status` -> `REVIEW`).
- Surveys (CSM or CSM_02 operator) and IDVTC members/dkg need an operator: make one (above). IDVTC: take over a live IDVTC operator, no kubo or `setGateAddrs` needed. The surveys CTA window is closed (D, see [SKILL.md](../SKILL.md#lane-d-not-verifiable-by-an-agent)); the `/surveys` page itself renders.

## STOP / cleanup

Stop only what you started.

- Background tasks (anvil, dev server, survey-api, cl-mock): `TaskStop`, or kill by the PID you recorded. Never `pkill anvil` / `pkill node`: other agents share them. Both e2e `globalTeardown.ts` (`tests/csm-widget`, `tests/cm-widget`) run `pkill -x anvil`, so running an e2e suite kills every anvil, including other agents'.
- Compose: `docker compose --env-file fork.env --profile <profile> down` (only profiles you brought up; containers are shared across checkouts).
- `start:dev` is a process tree (pnpm, nest watch, `dist/main`): kill the PIDs from `lsof -tiTCP:3003 -sTCP:LISTEN` and its parents, then recheck the port is free.
- Survey-api Postgres: stop it (`docker compose -f docker-compose.dev.yml stop postgres` in `~/projects/lido/csm-survey-api`) only if you started it.
- Shared fork: `evm_revert` your snapshot ([Mutating](#mutating)); tell the user if the fork stays mutated. CL mock: `yarn cl-mock reset` only for statuses you set (the file is shared).
- Remove temp worktrees you created.

## E2E stack differs

Playwright e2e has its own wallet and request mocks (`tests/shared/services`), not the dev wallet. See [tests/CLAUDE.md](../../../../tests/CLAUDE.md).
