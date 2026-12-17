import { sorting } from './utils';

describe('sorting', () => {
  it('treats two undefined values as equal and keeps order', () => {
    const items = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const sorted = [...items].sort(sorting(() => [undefined, 1]));
    expect(sorted).toEqual(items);
  });

  it('puts undefined last', () => {
    const items = [{ v: undefined }, { v: 2 }, { v: 1 }];
    const sorted = [...items].sort(sorting((i) => [i.v]));
    expect(sorted.map((i) => i.v)).toEqual([1, 2, undefined]);
  });
});
