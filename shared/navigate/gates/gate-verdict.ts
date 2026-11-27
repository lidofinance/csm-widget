import { PATH } from 'consts/urls';
import type { ShowFlags, ShowFlagsState } from 'shared/hooks';
import { coerceShowFlags } from 'utils/coerce-show-flags';
import {
  evalGuards,
  GuardVerdict,
  ROUTE_GUARDS,
  withoutLatchable,
} from './route-guards';
import { isResolutionReady, resolvePath } from './route-resolution';

/** A latched page skips resolution and eligibility guards but still obeys the rest */
export const evalPageGate = (
  path: PATH | undefined,
  state: ShowFlagsState,
  latched: boolean,
  flags?: ShowFlags,
): GuardVerdict => {
  if (!path) return { status: 'ok' };

  if (!latched) {
    if (!isResolutionReady(path, state)) return { status: 'pending' };
    const resolved = resolvePath(path, flags ?? coerceShowFlags(state));
    if (resolved !== path) return { status: 'redirect', to: resolved };
  }

  const guards = ROUTE_GUARDS[path] ?? [];
  return evalGuards(latched ? withoutLatchable(guards) : guards, state);
};
