import { isWrapped2026Visible, WRAPPED_2026_VISIBLE_UNTIL } from './wrapped';

describe('isWrapped2026Visible', () => {
  it('is visible through 2027-02-28 UTC', () => {
    expect(isWrapped2026Visible(Date.parse('2027-02-28T23:59:59Z'))).toBe(true);
  });
  it('hides from 2027-03-01 UTC', () => {
    expect(isWrapped2026Visible(WRAPPED_2026_VISIBLE_UNTIL)).toBe(false);
  });
});
