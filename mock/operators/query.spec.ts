import { defaultOperatorsQuery } from 'features/operators/consts';
import type { OperatorsQuery } from 'features/operators/types';
import { MOCK_OPERATORS } from './dataset';
import { queryOperators } from './query';

const run = (patch: Partial<OperatorsQuery>) =>
  queryOperators(MOCK_OPERATORS, {
    ...defaultOperatorsQuery('all'),
    pageSize: 1_000,
    ...patch,
  });

describe('queryOperators (mock of GET /v1/operators)', () => {
  it('lists the tab modules only', () => {
    const csm = run({ tab: 'csm' });
    expect(
      csm.rows.every((row) => ['csm', 'csm-0x02'].includes(row.module)),
    ).toBe(true);
    expect(csm.total).toBe(50);
    expect(run({}).total).toBe(MOCK_OPERATORS.length);
  });

  it('pages with the total over all pages', () => {
    const page2 = run({ tab: 'csm', pageSize: 10, page: 2 });
    expect(page2.rows).toHaveLength(10);
    expect(page2.total).toBe(50);
    expect(run({ tab: 'csm', pageSize: 10, page: 6 }).rows).toEqual([]);
  });

  it('filters by type', () => {
    const rows = run({ tab: 'csm', types: ['0x02'] }).rows;
    expect(rows.length).toBe(10);
    expect(rows.every((row) => row.module === 'csm-0x02')).toBe(true);
  });

  it('filters by issue type', () => {
    const invalid = run({ issues: { mode: 'any', types: ['invalid_keys'] } });
    expect(
      invalid.rows.every((row) => (row.issues?.invalidKeys ?? 0) > 0),
    ).toBe(true);
    const none = run({ issues: { mode: 'none' } });
    expect(none.rows.every((row) => row.issues?.total === 0)).toBe(true);
    expect(invalid.total + none.total).toBeLessThanOrEqual(
      MOCK_OPERATORS.length,
    );
  });

  it('searches by name, address prefix and index', () => {
    const [first] = MOCK_OPERATORS;
    expect(
      run({ search: first.rewardAddress.slice(0, 8) }).rows,
    ).toContainEqual(first);
    expect(
      run({ tab: 'csm', search: 'csm operator 3' }).rows.length,
    ).toBeGreaterThan(0);
    expect(run({ search: 'no such operator' }).total).toBe(0);
  });

  it('sorts both ways', () => {
    const asc = run({ sort: { key: 'activeStake', direction: 'asc' } }).rows;
    const desc = run({ sort: { key: 'activeStake', direction: 'desc' } }).rows;
    expect(asc[0].active.eth).toBeLessThanOrEqual(
      asc[asc.length - 1].active.eth,
    );
    expect(desc[0].active.eth).toBe(asc[asc.length - 1].active.eth);
  });
});
