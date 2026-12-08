export const WRAPPED_2026_VISIBLE_UNTIL = Date.parse('2027-03-01T00:00:00Z');

export const isWrapped2026Visible = (now: number = Date.now()): boolean =>
  now < WRAPPED_2026_VISIBLE_UNTIL;
