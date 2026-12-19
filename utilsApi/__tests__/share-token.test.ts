import type {
  OperatorStats,
  ShareCard,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import { cardFields } from 'features/wrapped-2026/logic/card-fields';
import { topShareStats } from 'features/wrapped-2026/logic/share';
import {
  buildCardMap,
  buildShareToken,
  resolveShareCard,
  toShareCard,
} from '../wrapped-2026/share-token';
import { wrappedStats } from '../wrapped-2026/stats-file';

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

const fileOf = (...operators: OperatorStats[]): WrappedFile =>
  ({
    operators: {
      CSM: Object.fromEntries(operators.map((op, i) => [String(i), op])),
      CSM_02: {},
    },
  }) as unknown as WrappedFile;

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

describe('resolveShareCard', () => {
  const file = fileOf(operator(), operator({ rewardsWei: '5000000000000' }));

  it('resolves a card present in the file', () => {
    expect(resolveShareCard(file, buildShareToken(CARD))).toEqual(CARD);
  });

  it('resolves a dust card with rewardsWei 1', () => {
    const dust = { ...CARD, rewardsWei: '5000000000000' };
    const card = resolveShareCard(file, buildShareToken(dust));
    expect(card?.rewardsWei).toBe('1');
    expect(cardFields(card as ShareCard)).toEqual(cardFields(dust));
  });

  it.each([
    ['unknown token', 'AAAAAAAA'],
    ['wrong length', 'AAAAAAA'],
    ['too long', 'AAAAAAAAA'],
    ['array', ['AAAAAAAA']],
    ['toString', 'toString'],
    ['__proto__', '__proto__'],
    ['path', '../../etc'],
  ])('rejects %s', (_name, value) => {
    expect(resolveShareCard(file, value)).toBeNull();
  });

  it('rejects a forged card that is not in the file', () => {
    const forged = buildShareToken({ ...CARD, activeDays: 999 });
    expect(resolveShareCard(file, forged)).toBeNull();
  });

  it('dedupes identical cards', () => {
    expect(
      buildCardMap(fileOf(operator(), operator({ strikes: 1 }))).size,
    ).toBe(1);
  });
});

describe('share token over the real stats file', () => {
  it('resolves every operator to the card the story shows', () => {
    expect(() => buildCardMap(wrappedStats)).not.toThrow();
    let operators = 0;
    const tokens = new Set<string>();
    for (const byId of Object.values(wrappedStats.operators))
      for (const op of Object.values(byId)) {
        const token = buildShareToken(op);
        const card = resolveShareCard(wrappedStats, token) as ShareCard;
        expect(Object.keys(card).sort()).toEqual(Object.keys(CARD).sort());
        expect(cardFields(card)).toEqual(cardFields(op));
        expect(topShareStats(card)).toEqual(topShareStats(op));
        tokens.add(token);
        operators++;
      }
    expect(buildCardMap(wrappedStats).size).toBe(tokens.size);
    expect(tokens.size).toBeLessThanOrEqual(operators);
  });
});
