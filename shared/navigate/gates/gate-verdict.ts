import { PATH } from 'consts/urls';
import type { ShowFlagsState, ShowRule } from 'shared/hooks';
import { ROUTES } from './routes';

export type GuardVerdict =
  { status: 'ok' } | { status: 'pending' } | { status: 'redirect'; to: PATH };

/** First pending step wins; `unset` are the flags it read while still loading */
export const runRoute = (
  path: PATH | undefined,
  state: ShowFlagsState,
  latched: boolean,
): { verdict: GuardVerdict; unset: ShowRule[] } => {
  for (const step of (path && ROUTES[path]) || []) {
    if (latched && step.once) continue;
    const unset = new Set<ShowRule>();
    const to = step.to((rule) => {
      const value = state[rule];
      if (value === undefined) unset.add(rule);
      return !!value;
    });
    if (unset.size > 0) {
      return { verdict: { status: 'pending' }, unset: [...unset] };
    }
    if (to) return { verdict: { status: 'redirect', to }, unset: [] };
  }
  return { verdict: { status: 'ok' }, unset: [] };
};

export const evalRoute = (
  path: PATH | undefined,
  state: ShowFlagsState,
  latched: boolean,
): GuardVerdict => runRoute(path, state, latched).verdict;
