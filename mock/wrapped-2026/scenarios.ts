import type {
  Identity,
  OperatorStats,
  WrappedApiResponse,
  WrappedModule,
  WrappedNetwork,
} from 'features/wrapped-2026/data/types';

export type WrappedScenario = {
  key: string;
  title: string;
  module: WrappedModule;
  id: string;
  data: WrappedApiResponse;
};

const NETWORK: WrappedNetwork = {
  ICS: { operators: 154, acceptanceRatePct: 40 },
  IDVTC: { operators: 12, acceptanceRatePct: 55 },
};

// Producer-consistent: percentile 4.2 ≤ 10 → PROOF_OF_COOL (rule 1 wins)
const FULL: OperatorStats = {
  activeDays: 259,
  keysUploaded: 3,
  blocksProposed: 2,
  blocksMissed: 0,
  rewardsWei: '14100000000000000',
  outperformanceX: 1.8,
  avgPerformanceBp: 9755,
  monthlyPerformanceBp: [
    9700, 9650, 9800, 9720, 9810, 9790, 9935, 9600, 9700, 9750, 9800, 9690,
  ],
  bestMonth: 7,
  performancePercentile: 4.2,
  queueDays: 19,
  strikes: 0,
  operatorType: 'ICS',
  identity: 'PROOF_OF_COOL',
};

const nulls = (length: number) =>
  Array.from<number | null>({ length }).fill(null);

const NO_DUTIES: Partial<OperatorStats> = {
  activeDays: 0,
  blocksProposed: 0,
  blocksMissed: 0,
  rewardsWei: '0',
  outperformanceX: null,
  avgPerformanceBp: null,
  monthlyPerformanceBp: nulls(12),
  bestMonth: null,
  performancePercentile: null,
  queueDays: null,
  strikes: 0,
  operatorType: null,
};

// Each patch satisfies its identity rule and fails every higher-priority one
const IDENTITY_PATCH: Record<Identity, Partial<OperatorStats>> = {
  PROOF_OF_COOL: {},
  BLOCK_WHISPERER: { performancePercentile: 18, blocksProposed: 4 },
  SLOT_SPOTTER: { performancePercentile: 18, blocksProposed: 2 },
  BLOCK_ROMANTIC: { performancePercentile: 18, blocksProposed: 1 },
  KEY_MULTIPLIER: {
    performancePercentile: 18,
    blocksProposed: 0,
    keysUploaded: 3,
  },
  KEY_PERSONALITY: {
    performancePercentile: 18,
    blocksProposed: 0,
    keysUploaded: 1,
  },
  EPOCH_OPTIMIST: {
    performancePercentile: 40,
    blocksProposed: 0,
    keysUploaded: 0,
  },
};

const withIdentity = (
  identity: Identity,
  patch: Partial<OperatorStats> = {},
): OperatorStats => ({
  ...FULL,
  ...IDENTITY_PATCH[identity],
  ...patch,
  identity,
});

const scenario = (
  key: string,
  title: string,
  operator: OperatorStats | null,
  module: WrappedModule = 'CSM',
  network: WrappedNetwork = NETWORK,
): WrappedScenario => ({
  key,
  title,
  module,
  id: '5',
  data: {
    network,
    operator,
  },
});

const IDENTITIES = Object.keys(IDENTITY_PATCH) as Identity[];

export const WRAPPED_SCENARIOS: WrappedScenario[] = [
  scenario('full-ics', 'Full, ICS (11 chapters)', FULL),
  scenario('idvtc', 'Full, IDVTC (11 chapters)', {
    ...FULL,
    operatorType: 'IDVTC',
  }),
  scenario('no-type', 'No operator type (10 chapters)', {
    ...FULL,
    operatorType: null,
  }),
  scenario(
    'csm02-one-frame',
    'CSM_02, one frame, unranked',
    withIdentity('KEY_PERSONALITY', {
      activeDays: 28,
      rewardsWei: '210000000000000',
      outperformanceX: null,
      avgPerformanceBp: 9912,
      monthlyPerformanceBp: [...nulls(11), 9912],
      bestMonth: null,
      performancePercentile: null,
      queueDays: 0,
      strikes: 0,
      operatorType: null,
    }),
    'CSM_02',
  ),
  scenario('no-blocks', 'No blocks', withIdentity('KEY_MULTIPLIER')),
  scenario('perfect-performance', 'Perfect performance (100%)', {
    ...FULL,
    avgPerformanceBp: 10000,
    monthlyPerformanceBp: Array.from({ length: 12 }, () => 10000),
    bestMonth: 11,
  }),
  scenario('dust', 'Dust rewards, no outperformance', {
    ...FULL,
    rewardsWei: '1',
    outperformanceX: null,
  }),
  scenario(
    'strikes-only',
    'Journey with strikes only',
    withIdentity('EPOCH_OPTIMIST', {
      performancePercentile: 60,
      queueDays: null,
      strikes: 2,
    }),
  ),
  scenario(
    'keys-only',
    'Keys only, no duties (sparse card)',
    withIdentity('KEY_MULTIPLIER', { ...NO_DUTIES, keysUploaded: 2 }),
  ),
  scenario('ics-no-rate', 'ICS, acceptance rate unknown', FULL, 'CSM', {
    ...NETWORK,
    ICS: { operators: 154, acceptanceRatePct: null },
  }),
  scenario('no-data', 'Not in file', null),
  ...IDENTITIES.map((identity) =>
    scenario(
      `identity-${identity}`,
      `Identity ${identity}`,
      withIdentity(identity),
    ),
  ),
];

export const findScenario = (key?: string): WrappedScenario =>
  WRAPPED_SCENARIOS.find((s) => s.key === key) ?? WRAPPED_SCENARIOS[0];
