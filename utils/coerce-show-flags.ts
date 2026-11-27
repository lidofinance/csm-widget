import type { ShowFlags, ShowFlagsState } from 'shared/hooks';

// Import directly, not via the utils barrel, to keep it loadable without the SDK graph.
export const coerceShowFlags = (state: ShowFlagsState): ShowFlags =>
  Object.fromEntries(
    Object.entries(state).map(([rule, value]) => [rule, !!value]),
  ) as ShowFlags;
