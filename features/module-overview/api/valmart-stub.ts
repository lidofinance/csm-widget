import type {
  RankChange,
  ValMartPeriod,
  ValMartRanking,
  ValMartRow,
} from '../types';

// Placeholder rankings until the ValMart source is known. The first ten rows follow Figma.

const NAMED: Pick<ValMartRow, 'name' | 'operatorId' | 'type'>[] = [
  { name: 'Chorus One', operatorId: 341, type: 'PTO' },
  { name: 'Figment', operatorId: 345, type: 'PGO' },
  { name: 'Kiln', operatorId: 4371, type: 'MODC' },
  { name: 'Blockdaemon', operatorId: 381, type: 'EEO' },
  { name: 'P2P Validator', operatorId: 473, type: 'PTO' },
  { name: 'Everstake', operatorId: 993, type: 'PTO' },
  { name: 'Simply Staking', operatorId: 196, type: 'IODC+' },
  { name: 'InfStones', operatorId: 129, type: 'PTO' },
  { name: 'Allnodes', operatorId: 12, type: 'MODC' },
  { name: 'StakeWise', operatorId: 94, type: 'PGO' },
];

const TYPES = ['PTO', 'PGO', 'MODC', 'EEO', 'IODC+'];
const TOTAL_ROWS = 87;

const PERIOD_SCALE: Record<ValMartPeriod, number> = {
  '7d': 1,
  '1m': 2.2,
  '6m': 4.5,
  ytd: 6,
  '1y': 7.5,
};

const PERIOD_SEED: Record<ValMartPeriod, number> = {
  '7d': 0,
  '1m': 1,
  '6m': 2,
  ytd: 3,
  '1y': 4,
};

const rankChange = (value: number): RankChange =>
  value > 0.2 ? 'up' : value < -0.2 ? 'down' : 'none';

const makeRow = (index: number, period: ValMartPeriod): ValMartRow => {
  const scale = PERIOD_SCALE[period];
  const swing = Math.sin(index * 1.9 + PERIOD_SEED[period]);
  const named = NAMED[index];
  const weight = 102.91 - index * 1.7 - (index > 9 ? index * 0.2 : 0);

  return {
    rank: index + 1,
    rankChange: rankChange(swing),
    operatorId: named?.operatorId ?? 1000 + index,
    name: named?.name ?? `Operator ${index + 1}`,
    type: named?.type ?? TYPES[index % TYPES.length],
    weight: Math.round(weight * 100) / 100,
    share: Math.max(0.001, 0.241 * 0.93 ** index),
    shareDelta: (swing * 0.018 * scale) / 10,
    tsa: index === 0 ? 845_000 : 300_000,
    tsaDelta: Math.round(swing * 20_000 * scale),
    csa: Math.round(720_000 * 0.92 ** index),
    csaDelta: Math.round(swing * 40_000 * scale),
  };
};

export const getValMartStub = (period: ValMartPeriod): ValMartRanking => ({
  period,
  rows: Array.from({ length: TOTAL_ROWS }, (_, index) =>
    makeRow(index, period),
  ),
});
