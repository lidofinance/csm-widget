import {
  NO_VALUE,
  formatCompact,
  formatDecimal,
  formatEther,
  formatDuration,
  formatGini,
  formatInteger,
  formatPp,
  formatShare,
  formatSignedCompact,
  formatSignedInteger,
  formatWeight,
  getDeltaTone,
} from '../formatters';

describe('overview formatters', () => {
  it('formats integers with thousands separators', () => {
    expect(formatInteger(9_087_872)).toBe('9,087,872');
    expect(formatInteger(52_130.6)).toBe('52,131');
  });

  it('formats decimals with one fraction digit', () => {
    expect(formatDecimal(3_455.6)).toBe('3,455.6');
    expect(formatDecimal(0)).toBe('0.0');
  });

  it('formats shares as percent, trimming to maxDigits', () => {
    expect(formatShare(0.404)).toBe('40.4%');
    expect(formatShare(0.2826, 2)).toBe('28.26%');
    expect(formatShare(0.045, 2)).toBe('4.5%');
    expect(formatShare(0.12)).toBe('12.0%');
  });

  it('formats durations with a rounded, pluralised unit', () => {
    expect(formatDuration(22, 'hour')).toBe('22 hours');
    expect(formatDuration(1.2, 'day')).toBe('1 day');
    expect(formatDuration(18.333, 'hour')).toBe('18 hours');
  });

  it('formats the Gini coefficient with four decimals', () => {
    expect(formatGini(0.1234)).toBe('0.1234');
    expect(formatGini(0)).toBe('0.0000');
    expect(formatGini(Number.NaN)).toBe(NO_VALUE);
  });

  it('never shows NaN, Infinity or a negative zero', () => {
    expect(formatInteger(Number.NaN)).toBe(NO_VALUE);
    expect(formatShare(Number.POSITIVE_INFINITY)).toBe(NO_VALUE);
    expect(formatDuration(Number.NaN, 'day')).toBe(NO_VALUE);
    expect(formatInteger(-0.4)).toBe('0');
    expect(formatShare(-0.0004)).toBe('0.0%');
  });
});

describe('module overview formatters', () => {
  it('formats compact amounts in lower case', () => {
    expect(formatCompact(845_000)).toBe('845k');
    expect(formatCompact(1_240_000)).toBe('1.2m');
    expect(formatCompact(-0.01)).toBe('0');
  });

  it('signs deltas and leaves zero unsigned', () => {
    expect(formatSignedCompact(52_000)).toBe('+52k');
    expect(formatSignedCompact(-20_000)).toBe('-20k');
    expect(formatSignedCompact(0)).toBe('0');
    expect(formatSignedInteger(124)).toBe('+124');
  });

  it('formats share changes in percentage points', () => {
    expect(formatPp(0.018)).toBe('+1.80pp');
    expect(formatPp(-0.0145)).toBe('-1.45pp');
    expect(formatPp(0)).toBe('0.00pp');
  });

  it('formats ValMart weight with two decimals', () => {
    expect(formatWeight(102.9)).toBe('102.90');
  });

  it('guards non-finite values', () => {
    expect(formatPp(Number.NaN)).toBe(NO_VALUE);
    expect(formatSignedCompact(Infinity)).toBe(NO_VALUE);
  });

  it('picks the tone from the rounded value', () => {
    expect(getDeltaTone('+1.80pp')).toBe('success');
    expect(getDeltaTone('-20k')).toBe('error');
    expect(getDeltaTone('0.00pp')).toBe('secondary');
  });
});

describe('formatEther', () => {
  it.each([
    [18.103659695990675, '18.1'],
    [2_324_844.3, '2,324,844.3'],
    [1, '1.0'],
    [0.036773971277525463, '0.0368'],
    [0.5, '0.5'],
    [0, '0.0'],
    [Number.NaN, NO_VALUE],
  ])('%s → %s', (value, expected) => {
    expect(formatEther(value)).toBe(expected);
  });
});
