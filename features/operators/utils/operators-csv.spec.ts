import { MOCK_OPERATORS } from 'mock/operators/dataset';
import { CSV_HEADERS, toCsvRows } from './operators-csv';

describe('toCsvRows', () => {
  it('has a header for every column', () => {
    const [row] = toCsvRows(MOCK_OPERATORS.slice(0, 1));
    expect(Object.keys(row).sort()).toEqual(Object.keys(CSV_HEADERS).sort());
  });

  it('writes type tags, full addresses and empty strikes outside CSM', () => {
    const first = (module: string) =>
      MOCK_OPERATORS.filter((row) => row.module === module).slice(0, 1);
    const [csmRow, curatedRow] = toCsvRows([
      ...first('csm-0x02'),
      ...first('curated-v1'),
    ]);
    expect(csmRow.type).toBe('0x02');
    expect(csmRow.rewardAddress).toHaveLength(42);
    expect(curatedRow.type).toBe('');
    expect(curatedRow.strikes).toBe('');
  });
});
