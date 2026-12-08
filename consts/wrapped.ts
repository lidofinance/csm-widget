export const WRAPPED_2026_VISIBLE_UNTIL = Date.parse('2027-03-01T00:00:00Z');

export const isWrapped2026Visible = (now: number = Date.now()): boolean =>
  now < WRAPPED_2026_VISIBLE_UNTIL;

// GitHub Pages site with one image per operator; null = per-identity fallback
export const WRAPPED_2026_OG_BASE: string | null =
  'https://lidofinance.github.io/csm-wrapped-2026';
