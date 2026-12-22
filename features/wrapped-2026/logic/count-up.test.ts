import { describe, expect, it } from 'vitest';
import { countUp, countUpTiming } from './count-up';

describe('countUp', () => {
  it('returns input verbatim at progress 1', () => {
    for (const v of [
      '1,234',
      '12.5',
      '98.7%',
      '3.21 ETH',
      '#12',
      '<0.01',
      'n/a',
    ])
      expect(countUp(v, 1)).toBe(v);
  });

  it('shows zero at progress 0, keeping affixes and decimals', () => {
    expect(countUp('1,234', 0)).toBe('0');
    expect(countUp('12.5', 0)).toBe('0.0');
    expect(countUp('98.70%', 0)).toBe('0.00%');
    expect(countUp('3.2100 ETH', 0)).toBe('0.0000 ETH');
    expect(countUp('#12', 0)).toBe('#0');
    expect(countUp('<0.01', 0)).toBe('<0.00');
    expect(countUp('2x', 0)).toBe('0x');
  });

  it('eases out and floors integers', () => {
    expect(countUp('1000', 0.5)).toBe('875');
    expect(countUp('10', 0.1)).toBe('2');
  });

  it('keeps thousands separators', () => {
    expect(countUp('1,234,567', 0.5)).toBe('1,080,246');
  });

  it('uses fixed decimals', () => {
    expect(countUp('10.00', 0.5)).toBe('8.75');
    expect(countUp('1,234.5678', 0.5)).toBe('1,080.2468');
  });

  it('leaves non-numeric text untouched', () => {
    expect(countUp('n/a', 0.3)).toBe('n/a');
    expect(countUp('', 0.3)).toBe('');
  });

  it('clamps negative progress', () => {
    expect(countUp('50', -1)).toBe('0');
  });
});

describe('countUpTiming', () => {
  it('staggers by order', () => {
    expect(countUpTiming('100', 0)).toEqual({ start: 160, duration: 1100 });
    expect(countUpTiming('100', 2)).toEqual({ start: 460, duration: 1100 });
  });

  it('shortens small integers only', () => {
    expect(countUpTiming('3', 0).duration).toBe(490);
    expect(countUpTiming('3.5', 0).duration).toBe(1100);
    expect(countUpTiming('4', 0).duration).toBe(1100);
  });
});
