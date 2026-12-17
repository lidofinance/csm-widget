import { PATH } from 'consts/urls';
import type { ShowFlagsState, ShowRule } from 'shared/hooks';
import { runRoute } from './gate-verdict';

export type TerminalResult =
  { status: 'ready'; path: PATH } | { status: 'pending' };

// Runaway backstop only; route-graph.spec proves the graph never loops
export const HOP_CAP = 10;

type Walk =
  { status: 'pending'; unset: ShowRule[] } | { status: 'ready'; path: PATH };

/** The page the browser rests on when navigating toward `start`; `pending` while a needed flag is loading */
const walk = (start: PATH, state: ShowFlagsState): Walk => {
  let current = start;

  for (let hop = 0; hop < HOP_CAP; hop += 1) {
    const { verdict, unset } = runRoute(current, state, false);
    if (verdict.status === 'pending') return { status: 'pending', unset };
    if (verdict.status === 'ok') return { status: 'ready', path: current };
    current = verdict.to;
  }

  // Fail safe to the unguarded HOME so a missed cycle cannot ping-pong in the browser
  console.error(`resolveTerminal exceeded ${HOP_CAP} hops from ${start}`);
  return { status: 'ready', path: PATH.HOME };
};

export const resolveTerminal = (
  start: PATH,
  state: ShowFlagsState,
): TerminalResult => {
  const result = walk(start, state);
  return result.status === 'pending' ? { status: 'pending' } : result;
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
  if (!path) return [];
  const result = walk(path, state);
  return result.status === 'pending' ? result.unset : [];
};
