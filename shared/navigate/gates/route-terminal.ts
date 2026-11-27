import { PATH } from 'consts/urls';
import type { ShowFlagsState } from 'shared/hooks';
import { coerceShowFlags } from 'utils/coerce-show-flags';
import { evalPageGate } from './gate-verdict';

export type TerminalResult =
  { status: 'ready'; path: PATH } | { status: 'pending' };

// Runaway backstop only; route-consistency.spec proves the graph never loops
export const HOP_CAP = 10;

/** The page the browser rests on when navigating toward `start`; `pending` while a needed flag is loading */
export const resolveTerminal = (
  start: PATH,
  state: ShowFlagsState,
): TerminalResult => {
  const flags = coerceShowFlags(state);
  let current = start;

  for (let hop = 0; hop < HOP_CAP; hop += 1) {
    const verdict = evalPageGate(current, state, false, flags);
    if (verdict.status === 'pending') return verdict;
    if (verdict.status === 'ok') return { status: 'ready', path: current };
    current = verdict.to;
  }

  // Fail safe to the unguarded HOME so a missed cycle cannot ping-pong in the browser
  console.error(`resolveTerminal exceeded ${HOP_CAP} hops from ${start}`);
  return { status: 'ready', path: PATH.HOME };
};

/** Terminal for callers that cannot show a splash (hrefs, imperative nav); `path` unchanged while flags load, the destination PageGate resolves it */
export const resolveNavigable = (path: PATH, state: ShowFlagsState): PATH => {
  const terminal = resolveTerminal(path, state);
  return terminal.status === 'ready' ? terminal.path : path;
};
