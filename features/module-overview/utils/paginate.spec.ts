import { getPageCount, paginate } from './paginate';

const rows = Array.from({ length: 23 }, (_, index) => index + 1);

describe('paginate', () => {
  it('counts pages, at least one', () => {
    expect(getPageCount(23, 10)).toBe(3);
    expect(getPageCount(0, 10)).toBe(1);
  });

  it('returns the requested page', () => {
    expect(paginate(rows, 1, 10)).toEqual(rows.slice(0, 10));
    expect(paginate(rows, 3, 10)).toEqual([21, 22, 23]);
  });

  it('clamps an out-of-range page', () => {
    expect(paginate(rows, 9, 10)).toEqual([21, 22, 23]);
    expect(paginate(rows, 0, 10)).toEqual(rows.slice(0, 10));
  });
});
