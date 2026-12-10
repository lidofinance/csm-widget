import { parseEther } from 'viem';
import { formatBalance } from '../format-balance';

describe('formatBalance', () => {
  it('keeps the existing output without grouping', () => {
    expect(formatBalance(parseEther('3455.6')).trimmed).toBe('3455.6');
  });

  it.each([
    ['3455.6', '3,455.6'],
    ['2324844.3', '2,324,844.3'],
    ['999', '999'],
    ['0.036773971277525463', '0.0367'],
    ['0', '0'],
  ])('groups thousands: %s → %s', (eth, expected) => {
    expect(
      formatBalance(parseEther(eth), {
        maxDecimalDigits: 4,
        trimTrailingZeros: true,
        groupThousands: true,
      }).trimmed,
    ).toBe(expected);
  });

  it('groups the full amount for the tooltip too', () => {
    expect(
      formatBalance(parseEther('14460.8123456'), { groupThousands: true })
        .actual,
    ).toBe('14,460.8123456');
  });
});
