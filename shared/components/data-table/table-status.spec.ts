import { tableStatus } from './table-status';

const columns = [
  { key: 'name', header: 'Operator' },
  { key: 'active', header: 'Active' },
];
const base = {
  isLoading: false,
  total: 342,
  page: 2,
  pageSize: 10,
  sort: undefined,
  columns,
  noun: 'operators',
};

describe('tableStatus', () => {
  it('describes the shown range', () => {
    expect(tableStatus(base)).toBe('11–20 of 342 operators');
  });

  it('names the sort column and direction', () => {
    expect(
      tableStatus({ ...base, sort: { key: 'active', direction: 'desc' } }),
    ).toBe('Sorted by Active, descending. 11–20 of 342 operators');
  });

  it('clips the last page to the total', () => {
    expect(tableStatus({ ...base, page: 35 })).toBe('341–342 of 342 operators');
  });

  it('says loading, empty, or nothing without data', () => {
    expect(tableStatus({ ...base, isLoading: true })).toBe('Loading operators');
    expect(tableStatus({ ...base, total: 0 })).toBe(
      'No operators match the filters',
    );
    expect(
      tableStatus({ ...base, total: 0, emptyMessage: 'No operators yet' }),
    ).toBe('No operators yet');
    expect(tableStatus({ ...base, total: null })).toBe('');
  });
});
