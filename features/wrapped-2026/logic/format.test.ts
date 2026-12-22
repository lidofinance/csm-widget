import {
  formatBp,
  formatCount,
  formatEth,
  formatInt,
  formatMultiplier,
  formatRate,
  monthName,
} from './format';

describe('formatEth', () => {
  it.each([
    ['0', '0'],
    ['1', '<0.0001'],
    ['99999999999999', '<0.0001'],
    ['100000000000000', '0.0001'],
    ['14100000000000000', '0.0141'],
    ['14199999999999999', '0.0141'],
    ['1000000000000000000', '1.0000'],
    ['12345678900000000000000', '12,345.6789'],
  ])('%s wei -> %s', (wei, expected) => {
    expect(formatEth(wei)).toBe(expected);
  });
});

describe('number formats', () => {
  it('formatInt uses thousands separators', () => {
    expect(formatInt(1234567)).toBe('1,234,567');
  });
  it('formatCount pluralizes and keeps separators', () => {
    expect(formatCount(1, ['day validated', 'days validated'])).toBe(
      '1 day validated',
    );
    expect(formatCount(259, ['day validated', 'days validated'])).toBe(
      '259 days validated',
    );
    expect(formatCount(1234, ['key', 'keys'])).toBe('1,234 keys');
  });
  it('formatBp shows 2 decimals, none when whole', () => {
    expect(formatBp(9755)).toBe('97.55%');
    expect(formatBp(10000)).toBe('100%');
    expect(formatBp(9750)).toBe('97.50%');
  });
  it('formatRate rounds to an integer percent', () => {
    expect(formatRate(40)).toBe('40%');
    expect(formatRate(39.6)).toBe('40%');
  });
  it('formatMultiplier prints the producer value as-is', () => {
    expect(formatMultiplier(1.8)).toBe('1.8x');
    expect(formatMultiplier(2)).toBe('2x');
  });
  it('monthName maps 1..12', () => {
    expect(monthName(1)).toBe('January');
    expect(monthName(7)).toBe('July');
    expect(monthName(12)).toBe('December');
  });
});
