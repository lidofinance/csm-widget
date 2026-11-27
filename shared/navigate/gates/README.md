# Gates — the routing contract

Every page wraps its content in `<PageGate path={PATH.X}>`. Access and navigation are driven by two declarative tables and pure functions over the tri-state flags (`useShowFlagsState`: `undefined` = still loading).

- **`ROUTE_RESOLUTION`** (`route-resolution.ts`) — navigation-time corrections: where a link or direct load should land for the current flags (e.g. `/keys` without a role → `/create`, claimer-only `/bond/add` → `/bond/claim`). Each entry lists `deps`, exactly the flags its `resolve` reads; `route-consistency.spec.ts` keeps the list exact.
- **`ROUTE_GUARDS`** (`route-guards.ts`) — ordered access rules per page, outer to inner. `evalGuards` returns `ok`, `pending` (a flag is loading → splash, blocks later rules) or `redirect` (first failing rule, default `PATH.HOME`).
- **`resolveTerminal(start, state)`** (`route-terminal.ts`) — loops resolution then guards to a fixpoint: the page the browser rests on, or `pending`. One real push, however long the redirect chain.

## Consumers

- **`PageGate`** — splash while initial data loads; waits for the path's resolution deps and redirects to the resolved page; then evaluates guards (`pending` → splash, `redirect` → `<Navigate>`); `dataLoading` splash applies after access is granted. `latch` keeps children mounted for the connected address once access was granted (success screens, where `CAN_CREATE_*` / `CAN_CLAIM_*` flip false after the tx): resolution redirects and `latchable` guards are skipped, other guards (module, operator) still redirect (`gate-verdict.ts`).
- **`<Navigate>`** — waits until `resolveTerminal(path)` is ready (splash meanwhile), then navigates through `useNavigate`, whose `correct()` reaches the same terminal.
- **`useCorrectPath` / `useNavigate`** (hrefs, imperative nav) — `resolveNavigable`: the terminal once loaded, the path unchanged while loading. Whatever it lands on, that page's `PageGate` re-validates on live flags.
- **`Gate`** — inline content switch by one `ShowRule`, never page access. Content switches (`pages/index.tsx`) sit inside `PageGate` so loading flags never flash the wrong branch.
- **`GateSupported`** — contract-version check, renders the unsupported page.

Pages without guards (`HOME`, `SETTINGS`, legacy redirect stubs) are open. `HOME` must stay unguarded: it is the terminal for every failing default redirect.

## Adding a page

1. Add the path to `consts/urls.ts`.
2. Add its guards to `ROUTE_GUARDS`; add a `ROUTE_RESOLUTION` entry only if it needs a role-aware forward.
3. Render `<PageGate path={PATH.X}>` in the page.
4. A guard may never send a page to a place whose resolution sends it back; the consistency spec fails on loops.

## Tests

`test-helpers.ts` builds the universe of reachable flag states (module × role × the flags guards and resolution read) and `simulateLoad` replays the PageGate/`<Navigate>` loop on the production primitives.

- `route-consistency.spec.ts` — every path resolves to an accessible page, direct loads never loop and rest where `<Navigate>` lands, `deps` are exact.
- `route-hops.spec.ts` — any direct load pushes at most once; loading defers; `resolveNavigable` pending passthrough.
- `route-resolution.spec.ts` — resolution cases per path.
- `shared/layout/navigation/nav-reachability.spec.ts` — every visible nav item reaches its own section.
