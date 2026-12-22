import type {
  OperatorStats,
  ShareCard,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import { cardFields } from 'features/wrapped-2026/logic/card-fields';
import { topShareStats } from 'features/wrapped-2026/logic/share';
import { buildShareToken } from 'features/wrapped-2026/logic/share-token';
import { buildCardMap, resolveShareCard } from '../wrapped-2026/share-token';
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

// real cards from archived stats: 2026-12-21 (not in 2026-12-08) and 2026-12-08 only
const PREV_TOKEN = '-1WCcyLm';
const PREV_CARD: ShareCard = {
  identity: 'EPOCH_OPTIMIST',
  operatorType: 'ICS',
  activeDays: 355,
  rewardsWei: '1322900000000000000',
  avgPerformanceBp: 9887,
  blocksProposed: 56,
  keysUploaded: 0,
};
const FIRST_TOKEN = '--RchzGg';
const FIRST_CARD: ShareCard = {
  identity: 'SLOT_SPOTTER',
  operatorType: 'ICS',
  activeDays: 342,
  rewardsWei: '870000000000000000',
  avgPerformanceBp: 9965,
  blocksProposed: 33,
  keysUploaded: 0,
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

  it('rejects a forged card that is not in the archive either', () => {
    const forged = buildShareToken({ ...PREV_CARD, activeDays: 1 });
    expect(resolveShareCard(file, forged)).toBeNull();
  });

  it('resolves a token from the previous stats via the archive', () => {
    expect(resolveShareCard(file, PREV_TOKEN)).toEqual(PREV_CARD);
  });

  it('resolves a token only present in the first stats via the archive', () => {
    expect(resolveShareCard(file, FIRST_TOKEN)).toEqual(FIRST_CARD);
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
