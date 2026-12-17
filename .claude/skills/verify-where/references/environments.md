# Environments: chain x module x flags

What differs per chain and env, and how to reproduce it locally. Lanes (A/B/C/D): [SKILL.md](../SKILL.md). Fork bring-up: [fork-setup.md](fork-setup.md).

## Matrix

One unified widget: every deployment serves all modules configured for its chain. No `MODULE` env. `deployedModules` = SDK `getDeployedModules(config.defaultChain)` (`consts/modules/index.ts`), CSM first; the active operator decides which module a screen shows.

| Chain        | Modules           | Notes                                                                                                              |
| ------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| Hoodi 560048 | CSM + CM + CSM_02 | Gates: CSM permissionless/ICS/IDVTC, CSM_02 permissionless only, CM 7 curated (PO PTO PGO DO EEO IODC IODCP)       |
| Mainnet 1    | CSM + CM + CSM_02 | Same gate sets. StakingRouter `getStakingModuleIds()` = [1..5] (checked 2026-11-27); SDK ids CSM 3, CM 4, CSM_02 5 |

Chain is per server: `yarn dev` (chain from `.env.local`), `DEFAULT_CHAIN=1 PORT=3010 yarn dev` (mainnet). `DEFAULT_CHAIN` unset = 560048 (`config/client-env.mjs`), but `.env.example` ships `DEFAULT_CHAIN=1`.

Deployed superapp URLs: not known yet (image `operators-superapp` via Harbor, chart not in `helm-charts-csm` locally). Ask the user for a live URL for lane A on a deployment.

## One chain per server

- wagmi `supportedChains = [defaultChain]` (`modules/web3/web3-provider/web3-provider.tsx`). A wallet on another chain gives `isAccountActive=false` (`modules/web3/hooks/use-dapp-status.ts`).
- Chain-dependent rules (`IS_MAINNET`, links, flag defaults) follow the server chain, not the wallet chain.
- A Hoodi server still needs a mainnet RPC: a separate mainnet wagmi client (`web3-provider.tsx`, `mainnetConfig`) serves ENS, ETH/USD price, ICS/IDVTC verify-message, IDVTC member ownership. URL = `lido-user-config.rpcUrls[1]`, else `/api/rpc?chainId=1` (`EL_RPC_URLS_1`); falls back to wagmi's default public mainnet RPC, not a failure.
- `/api/rpc` allows calls to every deployed module of the server chain plus mainnet commons (`utilsApi/contractAddressesMetricsMap.ts`). Still rate limited (`RATE_LIMIT`).

## Env per server

`yarn dev` is `node server.mjs`, not `next dev`. It serves `/runtime/window-env.js` from its own `process.env` in memory (`server.mjs`, `config/client-env.mjs`), so servers with different env do not leak into each other.

- Command-line env beats `.env.local` (`@next/env` does not overwrite existing `process.env`): `DEFAULT_CHAIN=1 PORT=3010 yarn dev`.
- Port: `PORT` env only; `-p`/`-H` are ignored. Hostname is `localhost`.
- Two dev servers in one checkout share `.next`: use a separate git worktree for a second server.

## Feature flags

Flags (`config/feature-flags/types.ts`): `icsApplyForm`, `surveysSetupEnabled`, `seedDepositBanners`, `disableDepositDataValidation`, `disableIcsProofValidation`, `disableDepositDataSignatureValidation`.

- Defaults (`config/feature-flags/utils.ts`): first three = `isMainnet` (server `defaultChain === 1`), `disable*` = false. `seedDepositBanners` gates the CSM_02 seed-deposit banner on create (`features/create-node-operator/share-limit-banner`).
- All overrides need `qaToolsEnabled` = `config.isTestEnv` = `IS_PROD` not true (`config/qa-tools.ts`). Chain does not matter: a `DEFAULT_CHAIN=1` dev app honors `--flags`.
- Override 1: localStorage `lido-feature-flags`; the hook returns `{...defaults, ...state}` (`context-hook.tsx`). Local: `verify.mjs --flags '{"icsApplyForm":true}'`.
- Override 2: query params `?ics-apply=1`, `survey-setup`, `disable-deposit-validation`, `disable-ics-proof-validation`, `disable-deposit-signature-validation` (`providers/modify-provider.tsx`; none for `seedDepositBanners`). Persisted like localStorage.
- Override 3: `/qa-config` checkboxes (all six).
- `IS_PROD=true`: flags fixed to defaults, `/qa-config` 404s, and `lido-user-config` (rpcUrls, clApiUrls, ipfsGateways, surveyApiUrl) is ignored. So `verify.mjs --fork`, `--ipfs`, `--survey-api`, `--flags` do nothing on such a server.

## Surveys (CSM family) and ICS/IDVTC apply (CSM)

CM is excluded from both.

- `isSurveysAvailable` = surveys API configured && `surveysSetupEnabled` && active module CSM or CSM_02 (`shared/hooks/is-surveys-available.ts`). Drives `IS_SURVEYS_ACTIVE`, Surveys nav, `/surveys` gate (redirects home).
- `useIcsApplyEnabled` = `icsApplyForm` && CSM deployed on the chain (`shared/hooks/use-ics-apply-enabled.ts`); not tied to the active operator.
- "Operator Type" nav: `CAN_CLAIM_ICS` or `CAN_CLAIM_IDVTC` or (`IS_CSM_FAMILY_SCOPE` && `ICS_APPLY_ENABLED`) (`use-nav-items.tsx`; arrays are AND inside, OR outside). `IS_CSM_FAMILY_SCOPE` = CSM-family operator or no operator. `ICS_APPLY_ENABLED` also gates `pages/type/{index,ics-apply,idvtc-apply}`, `shared/navigate/get-correct-path.ts`.
- Surveys CTA also needs the quarterly window from `getSurveyDates` (`shared/hooks/use-survey-enabled.ts`, 3 weeks around each quarter start). Last window Sep 17-Oct 7 2026, next about Dec 17 2026-Jan 6 2027. Outside it the live CTA is D; the banner view itself renders on `/test/dashboard` (C).
- Verify locally: Hoodi app + `--flags icsApplyForm=true,surveysSetupEnabled=true`. Sign-in/submit needs a survey API: [fork-setup.md](fork-setup.md#local-survey-api--siwe).

## Survey API URL

Precedence: `lido-user-config.surveyApiUrl` > `SURVEYS_API_URL` env > per-chain default `csm-survey-api.lido.fi` / `csm-survey-api.testnet.fi` (`modules/surveys-sdk/api/surveys-api.ts`, `consts/external-links.ts`). Resolved at module load: reload after changing. Local override: `verify.mjs --survey-api <url>` or `/qa-config` (both need `IS_PROD` unset).

CSP: none in dev; `yarn start` (production) sets it in `server.mjs` from `config/csp/policy.mjs`: `connect-src 'self' https: wss:` blocks `http://localhost` APIs, unless `CSP_REPORT_ONLY=true` (report only).

## Test-env banner

`TestEnvBanner` (`shared/components/test-env-banner`, from `@lidofinance/lido-app-ui`), rendered above the layout in `shared/layout/layout.tsx`. Shown when `config.isTestEnv` (`IS_PROD` not true). `IS_PROD=true PORT=3010 yarn dev` hides it, but also disables QA tools (above). No header chain pill.

## Mainnet-only UI

| Difference                                                                            | Source                                                                                   | Local repro                                                          |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| UPR (performance) card + migalabs, CSM operators only                                 | `features/dashboard/utils/is-upr-enabled.ts`, `utilsApi/getPerformance.ts`               | `DEFAULT_CHAIN=1` app on a mainnet fork; variants: `/test/dashboard` |
| Validation API v2 (v1 on Hoodi)                                                       | `utilsApi/address-validity.ts`                                                           | `DEFAULT_CHAIN=1` app                                                |
| Etherscan prefix (`hoodi.` vs none)                                                   | `utils/get-etherscan-link.ts`                                                            | either app                                                           |
| Beaconchain entity / rated / migalabs links (CSM only; rated/migalabs empty on Hoodi) | `shared/hooks/use-external-links.ts`, `consts/external-links.ts`                         | `DEFAULT_CHAIN=1` app                                                |
| Flag defaults ON (ICS apply, surveys, seed banners)                                   | see Feature flags                                                                        | `DEFAULT_CHAIN=1` app                                                |
| Unlimited event range + historical calls (slow first load)                            | `modules/web3/web3-provider/lido-sdk.tsx` (`maxEventBlocksRange`, `skipHistoricalCalls`) | mainnet fork: `--wait 60000 --timeout 240000`                        |

Live mainnet is read-only (lane A, `--url <mainnet app>`); mainnet txs are D.

## Per-module differences (one app)

Follow the active operator's module: FAQ set (`faq/index.ts` `FAQ_BY_MODULE`, CSM_02 shares CSM's), beaconchain/rated/migalabs links and UPR card CSM only, top-up allocation / groups CM only. Repro: same app, an operator of that module (pick with `find-operators --module <m>`; see visual-verify for how to select a module's operator).

## Multi-module addresses

Operators of one address can span modules; all show in one app (selection modal, My Operators). Find them: `find-operators.mjs --module all [--rpc <fork-or-node>] [--min-modules N] [--json]`.

Hoodi, measured 2026-10-13 (re-check): 485 CSM / 74 CM / 35 CSM_02 operators; 20 addresses span >=2 modules, none span 3. Shapes seen:

- CSM + CSM_02: `0xe80efd4b…28e8` = csm#0 (rewards), csm#473, csm#474, csm02#0.
- CSM + CM: `0x2a87e062…6bef` = csm#272 + cm#15, cm#16; `0xec1e924c…c7b7` = csm#49 + cm#55.

Take full addresses from running the command; the ones above are truncated.

## TBD (not supported yet)

The dev wallet is EOA-only; extending `~/projects/lido/csm-dev-wallet` could add these.

- WalletConnect-like wallet flows.
- Multisig/Safe: contract owner, off-chain signatures, ERC-1271 verification.
- Account abstraction: ERC-4337 / EIP-7702 smart accounts.
