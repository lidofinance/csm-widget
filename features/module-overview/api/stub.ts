import { PROTOCOL_OVERVIEW_STUB } from 'features/protocol-overview/api/stub';
import type {
  OverviewModuleKey,
  TimePoint,
} from 'features/protocol-overview/types';
import type { ModuleOverview, OperatorTypes } from '../types';

// Placeholder data until the module API exists. Stake, limits and operator counts come from
// the overview stub so both screens agree; the rest follows the Figma frames.

const DAY = 24 * 60 * 60;
const SERIES_END = Date.UTC(2026, 9, 15) / 1000;

// Deterministic step-like growth so SSR and client render the same series
const makeGrowth = (days: number, to: number, seed: number): TimePoint[] =>
  Array.from({ length: days }, (_, i) => {
    const progress = i / (days - 1);
    const steps = Math.floor(progress * 12 + Math.sin(i / 9 + seed) * 0.8);
    return {
      timestamp: SERIES_END - (days - 1 - i) * DAY,
      value: Math.max(0, to * (0.25 + 0.75 * Math.min(1, steps / 12))),
    };
  });

// Spiky queue shape, as in the design
const makeQueue = (days: number, peak: number, seed: number): TimePoint[] =>
  Array.from({ length: days }, (_, i) => {
    const wave = Math.max(0, Math.sin(i / 23 + seed)) ** 3;
    const noise = Math.abs(Math.sin(i * 1.7 + seed)) * 0.15;
    return {
      timestamp: SERIES_END - (days - 1 - i) * DAY,
      value: Math.round(peak * Math.min(1, wave + noise)),
    };
  });

const PERFORMANCE_SOURCE = {
  name: 'rated.network',
  href: 'https://rated.network',
};
const DUNE_SOURCE = { name: 'Dune', href: 'https://dune.com' };

const overviewModule = (module: OverviewModuleKey) => {
  const stats = PROTOCOL_OVERVIEW_STUB.modules.find(
    (item) => item.module === module,
  );
  if (!stats) throw new Error(`Stub has no module ${module}`);
  return stats;
};

const CSM_TYPES: OperatorTypes = {
  activeOperators: 435,
  types: [
    { type: 'ics', name: 'ICS', operators: 214, stake: 627_663 },
    { type: 'idvtc', name: 'IDVTC', operators: 38, stake: 104_897 },
    { type: 'default', name: 'Default', operators: 183, stake: 821_060 },
  ],
};

// Names follow Figma, including the repeated "Decentralization Operator" — see the atlas note
const CURATED_V2_TYPES: OperatorTypes = {
  activeOperators: 38,
  types: [
    {
      type: 'pto',
      name: 'Professional Trusted Operator',
      operators: 12,
      stake: 1_242_118,
    },
    {
      type: 'po',
      name: 'Professional Operator',
      operators: 10,
      stake: 1_110_018,
    },
    { type: 'pgo', name: 'Public Good Operator', operators: 7, stake: 559_617 },
    {
      type: 'do-1',
      name: 'Decentralization Operator',
      operators: 4,
      stake: 138_398,
    },
    {
      type: 'do-2',
      name: 'Decentralization Operator',
      operators: 3,
      stake: 12_347,
    },
    { type: 'other', name: 'Other', operators: 2, stake: 12_347 },
  ],
};

type Extra = Pick<ModuleOverview, 'operatorTypes' | 'depositQueue'> & {
  activeKeysDelta: number;
  nextOperator: ModuleOverview['stake']['nextOperator'];
  topUpCapacity: number | null;
  depositableKeys: { keys: number; eth: number } | null;
  daoFee: number;
  seed: number;
};

const EXTRAS: Record<OverviewModuleKey, Extra> = {
  csm: {
    activeKeysDelta: 124,
    nextOperator: { id: 379, name: null },
    topUpCapacity: null,
    depositableKeys: null,
    daoFee: 0.062,
    operatorTypes: CSM_TYPES,
    depositQueue: {
      keys: 8_488,
      eth: 271_616,
      history: makeQueue(640, 6_000, 1),
    },
    seed: 1,
  },
  'csm-0x02': {
    activeKeysDelta: 18,
    nextOperator: { id: 52, name: null },
    topUpCapacity: null,
    depositableKeys: null,
    daoFee: 0.062,
    operatorTypes: null,
    depositQueue: { keys: 412, eth: 52_736, history: makeQueue(640, 900, 2) },
    seed: 2,
  },
  'curated-v2': {
    activeKeysDelta: 124,
    nextOperator: { id: 12, name: 'Staking Facilities' },
    // 310,000 available = 258,800 top-up + 25 keys × 2048
    topUpCapacity: 258_800,
    depositableKeys: { keys: 25, eth: 51_200 },
    daoFee: 0.062,
    operatorTypes: CURATED_V2_TYPES,
    depositQueue: null,
    seed: 3,
  },
  'curated-v1': {
    activeKeysDelta: 124,
    nextOperator: { id: 7, name: 'Staking Facilities' },
    topUpCapacity: null,
    depositableKeys: { keys: 3_750, eth: 120_000 },
    daoFee: 0.062,
    operatorTypes: null,
    depositQueue: null,
    seed: 4,
  },
  sdvt: {
    activeKeysDelta: 124,
    nextOperator: { id: 3, name: 'Staking Facilities' },
    topUpCapacity: null,
    depositableKeys: { keys: 750, eth: 24_000 },
    daoFee: 0.062,
    operatorTypes: null,
    depositQueue: null,
    seed: 5,
  },
};

const buildModule = (module: OverviewModuleKey): ModuleOverview => {
  const stats = overviewModule(module);
  const extra = EXTRAS[module];

  return {
    module,
    kpi: {
      tvl: stats.activeStake,
      tvlAsOf: 1_796_558_604,
      tvlHistory: makeGrowth(120, stats.activeStake, extra.seed),
      performance: {
        value: 0.9883,
        networkDelta: 0.0031,
        source: PERFORMANCE_SOURCE,
      },
      activeOperators: stats.operators,
      gini: 0.9168,
      daoFee: extra.daoFee,
    },
    stake: {
      activeKeys: stats.activeKeys,
      activeKeysDelta: extra.activeKeysDelta,
      lastDepositAt: Date.UTC(2026, 6, 2, 10, 19, 59) / 1000,
      nextOperator: extra.nextOperator,
      activeStakeHistory: makeGrowth(640, stats.activeStake, extra.seed),
      activeStakeSource: DUNE_SOURCE,
      activeStake: stats.activeStake,
      availableCapacity: stats.availableCapacity,
      topUpCapacity: extra.topUpCapacity,
      depositableKeys: extra.depositableKeys,
      stakeShareLimit: stats.stakeShareLimit,
      protocolStake: PROTOCOL_OVERVIEW_STUB.stake.protocolStake,
    },
    operatorTypes: extra.operatorTypes,
    depositQueue: extra.depositQueue,
  };
};

export const getModuleOverviewStub = (
  module: OverviewModuleKey,
): ModuleOverview => buildModule(module);
