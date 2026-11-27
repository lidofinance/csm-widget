import { PATH } from 'consts/urls';
import type { ShowFlagsState, ShowRule } from 'shared/hooks';
import { evalRoute, runRoute } from './gate-verdict';

export type TerminalResult =
  { status: 'ready'; path: PATH } | { status: 'pending' };

// Runaway backstop only; route-graph.spec proves the graph never loops
export const HOP_CAP = 10;

/** The page the browser rests on when navigating toward `start`; `pending` while a needed flag is loading */
export const resolveTerminal = (
  start: PATH,
  state: ShowFlagsState,
): TerminalResult => {
  let current = start;

  for (let hop = 0; hop < HOP_CAP; hop += 1) {
    const verdict = evalRoute(current, state, false);
    if (verdict.status === 'pending') return verdict;
    if (verdict.status === 'ok') return { status: 'ready', path: current };
    current = verdict.to;
  }

  // Fail safe to the unguarded HOME so a missed cycle cannot ping-pong in the browser
  console.error(`resolveTerminal exceeded ${HOP_CAP} hops from ${start}`);
  return { status: 'ready', path: PATH.HOME };
};

/** For callers without a splash (hrefs); unchanged while loading, the destination PageGate resolves it */
export const resolveNavigable = (path: PATH, state: ShowFlagsState): PATH => {
  const terminal = resolveTerminal(path, state);
  return terminal.status === 'ready' ? terminal.path : path;
};

/** Loading flags blocking `path`; diagnostics only */
export const pendingRules = (
  path: PATH | undefined,
  state: ShowFlagsState,
): ShowRule[] => {
  let current = path;
  for (let hop = 0; hop < HOP_CAP; hop += 1) {
    const { verdict, unset } = runRoute(current, state, false);
    if (verdict.status === 'pending') return unset;
    if (verdict.status === 'ok') return [];
    current = verdict.to;
  }
  return [];
};
