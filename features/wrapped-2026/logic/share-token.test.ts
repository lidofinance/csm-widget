import type { OperatorStats, ShareCard } from '../data/types';
import { buildShareToken, toShareCard } from './share-token';

const CARD: ShareCard = {
  identity: 'BLOCK_WHISPERER',
  operatorType: 'IDVTC',
  activeDays: 321,
  rewardsWei: '1234500000000000000',
  avgPerformanceBp: 9876,
  blocksProposed: 12,
  keysUploaded: 480,
};

const operator = (patch: Partial<OperatorStats> = {}) =>
  ({
    ...CARD,
    rewardsWei: '1234567890123456789',
    strikes: 0,
    queueDays: 3,
    ...patch,
  }) as OperatorStats;

describe('share token', () => {
  const token = buildShareToken(CARD);

  it('is deterministic, 8 url-safe chars', () => {
    expect(token).toMatch(/^[A-Za-z0-9_-]{8}$/);
    expect(buildShareToken({ ...CARD })).toBe(token);
  });

  it('matches the golden value', () => {
    expect(token).toBe('4u8resHa');
  });

  it('ignores non-card fields and sub-unit wei remainder', () => {
    expect(buildShareToken(operator({ strikes: 5, queueDays: 99 }))).toBe(
      token,
    );
  });

  it.each<Partial<ShareCard>>([
    { identity: 'SLOT_SPOTTER' },
    { operatorType: null },
    { activeDays: 322 },
    { rewardsWei: '1234600000000000000' },
    { avgPerformanceBp: null },
    { blocksProposed: 13 },
    { keysUploaded: 481 },
  ])('differs when %o changes', (patch) => {
    expect(buildShareToken({ ...CARD, ...patch })).not.toBe(token);
  });

  it('toShareCard is idempotent and normalizes rewards', () => {
    const once = toShareCard(operator());
    expect(once.rewardsWei).toBe('1234500000000000000');
    expect(toShareCard(once)).toEqual(once);
    expect(toShareCard({ ...CARD, rewardsWei: '0' }).rewardsWei).toBe('0');
    const dust = toShareCard({ ...CARD, rewardsWei: '5000000000000' });
    expect(dust.rewardsWei).toBe('1');
    expect(toShareCard(dust)).toEqual(dust);
  });
});
