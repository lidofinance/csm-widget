# Gates — routing contract

Each page wraps content in `<PageGate path={PATH.X}>`. Access and navigation come from one table, `ROUTES` (`routes.ts`), evaluated over tri-state flags (`undefined` = loading). Unlisted pages are open; `HOME` must stay open (terminal of every default redirect).

| Piece                                        | Role                                                                                               |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `need(rule, to = HOME)`                      | redirect to `to` unless `rule` holds                                                               |
| `decide(read => PATH?)`                      | free-form redirect choice                                                                          |
| `once(step)`                                 | eligibility the page's own tx flips; skipped while latched; `PageGate` latches pages that have one |
| `evalRoute`                                  | steps in order: `ok` / `pending` (a read flag is loading) / `redirect`                             |
| `resolveTerminal`                            | follows redirects to the resting page or `pending` (one real navigation)                           |
| `PageGate` / `<Navigate>` / `useCorrectPath` | `LoadingPage` on `pending` (path unchanged); `<Navigate>` and hrefs go straight to the terminal    |
| `Gate` / `GateSupported`                     | inline content switch by one rule / contract-version check; never page access                      |

Rules:

- Read order is wait order; a step waits only for the flags it reads.
- Every flag a step reads must be pending-gated or static, else it commits early on a false. Convention only; the specs check the evaluator, not that steps follow it.
- A latched page skips `once` steps only; keep at least one non-`once` step.
- Add a page: path in `consts/urls.ts`, steps in `ROUTES`, `<PageGate>` in the page. `route-graph.spec.ts` fails on loops and on terminals that commit before a read flag settles; `routes.spec.ts` needs an allowed and a denied case for the new path.
