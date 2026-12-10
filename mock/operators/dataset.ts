import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { TYPE_TAGS } from 'features/operators/consts';
import type { OperatorRow, OperatorTypeFilter } from 'features/operators/types';
import type { OverviewModuleKey } from 'features/protocol-overview/types';

// Deterministic sample operators for the test stand, shaped like the
// proposed GET /v1/operators rows. Not protocol data.

const MODULE_IDS: Record<OverviewModuleKey, number> = {
  'curated-v1': 1,
  sdvt: 2,
  csm: 4,
  'curated-v2': 5,
  'csm-0x02': 6,
};

const CURATED_NAMES = [
  'Stakin by The Tie',
  'RockLogic GmbH',
  'stakefish',
  'HashKey Cloud',
  'InfStones',
  'Galaxy',
  'P2P.org',
  'Kukis Global',
  'Sigma Prime',
  'Twinstake',
  'ChainSafe',
  'MAVAN',
  'Prysm Team at Offchain Labs',
  'Launchnodes',
  'Attestant (BVI) Limited',
  'SenseiNode',
];

const COUNTS: Record<OverviewModuleKey, number> = {
  'curated-v1': 18,
  'curated-v2': 14,
  csm: 40,
  'csm-0x02': 10,
  sdvt: 8,
};

// mulberry32: a small seeded PRNG, so every run shows the same rows
const rng = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const address = (random: () => number) =>
  `0x${Array.from({ length: 40 }, () =>
    Math.floor(random() * 16).toString(16),
  ).join('')}`;

const CSM_TYPES: OperatorTypeFilter[] = [
  '0x01',
  '0x01',
  '0x01-ics',
  '0x01-idvtc',
];

const makeRow = (
  module: OverviewModuleKey,
  operatorIndex: number,
  random: () => number,
): OperatorRow => {
  const csmFamily = module === 'csm' || module === 'csm-0x02';
  const ethPerKey =
    module === 'csm-0x02' || module === 'curated-v2' ? 2048 : 32;
  const activeKeys = Math.floor(random() * (csmFamily ? 60 : 400)) + 1;
  const depositableKeys = Math.floor(random() * 30);
  const exitedKeys = random() < 0.3 ? Math.floor(random() * 4) + 1 : 0;
  const invalidKeys = random() < 0.12 ? Math.floor(random() * 3) + 1 : 0;
  const duplicateKeys = random() < 0.08 ? Math.floor(random() * 2) + 1 : 0;
  const type: OperatorTypeFilter | null =
    module === 'csm-0x02'
      ? '0x02'
      : module === 'csm'
        ? CSM_TYPES[Math.floor(random() * CSM_TYPES.length)]
        : null;

  return {
    module,
    moduleId: MODULE_IDS[module],
    operatorIndex,
    name: csmFamily
      ? `CSM Operator ${operatorIndex}`
      : `${CURATED_NAMES[operatorIndex % CURATED_NAMES.length]}${
          operatorIndex >= CURATED_NAMES.length ? ` ${operatorIndex}` : ''
        }`,
    rewardAddress: address(random),
    types: type ? [...TYPE_TAGS[type]] : [],
    active: { keys: activeKeys, eth: activeKeys * ethPerKey },
    depositable: { keys: depositableKeys, eth: depositableKeys * ethPerKey },
    exited: { keys: exitedKeys, eth: exitedKeys * 32 },
    strikes: csmFamily
      ? random() < 0.15
        ? Math.floor(random() * 3) + 1
        : 0
      : null,
    issues: {
      invalidKeys,
      duplicateKeys,
      total: invalidKeys + duplicateKeys,
    },
  };
};

export const MOCK_OPERATORS: OperatorRow[] = (
  Object.keys(COUNTS) as OverviewModuleKey[]
).flatMap((module) => {
  const random = rng(MODULE_IDS[module] * 1_000);
  return Array.from({ length: COUNTS[module] }, (_, index) =>
    makeRow(module, index, random),
  );
});

/** A row's type filter value, from its tags */
export const typeFilterOf = (row: OperatorRow): OperatorTypeFilter | null => {
  if (row.types.includes(OPERATOR_TYPE.CSM2_DEF)) return '0x02';
  if (row.types.includes(OPERATOR_TYPE.CSM_ICS)) return '0x01-ics';
  if (row.types.includes(OPERATOR_TYPE.CSM_IDVTC)) return '0x01-idvtc';
  if (row.types.includes(OPERATOR_TYPE.CSM_DEF)) return '0x01';
  return null;
};
