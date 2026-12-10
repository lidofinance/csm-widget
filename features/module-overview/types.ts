// Data contract of the staking module pages.
// The API is designed after the UI: these types are the proposal it starts from.
// Amounts are in ETH as plain numbers, shares are 0..1.
//
// `null` marks data node-operators-superapp-backend does not serve yet (see
// the atlas: csm-widget research, superapp API coverage); the page shows it as
// "not available yet". Whether a module has a block at all is page config
// (`MODULE_PAGES[module].blocks`), not data.

import type {
  OverviewModuleKey,
  TimePoint,
} from 'features/protocol-overview/types';

export type DataSource = { name: string; href: string };

export type ModuleKpi = {
  /** The module's CL validator balance at the last oracle report */
  tvl: number | null;
  /** Unix seconds of that report; null when unknown */
  tvlAsOf: number | null;
  tvlHistory: TimePoint[];
  performance: {
    value: number;
    /** Difference with the network average; negative when below */
    networkDelta: number;
    source: DataSource;
  } | null;
  activeOperators: number;
  gini: number | null;
  daoFee: number | null;
};

export type ModuleStake = {
  activeKeys: number;
  /** Change of active keys; the window is not decided yet */
  activeKeysDelta: number | null;
  /** Unix seconds; null before the first deposit */
  lastDepositAt: number | null;
  /** `name` is null for permissionless operators, shown by id */
  nextOperator: { id: number; name: string | null } | null;
  activeStakeHistory: TimePoint[];
  activeStakeSource: DataSource | null;
  activeStake: number | null;
  /** Equals top-up capacity plus depositable keys capacity when both are known */
  availableCapacity: number | null;
  /** Shown for modules with `blocks.topUps` only */
  topUpCapacity: number | null;
  depositableKeys: { keys: number; eth: number } | null;
  /** Stake share limit, 0..1; null means unlimited */
  stakeShareLimit: number | null;
  /** Total stake of the protocol, for the limit in ETH and the share */
  protocolStake: number | null;
};

export type OperatorTypeRow = {
  type: string;
  name: string;
  operators: number;
  stake: number;
};

export type OperatorTypes = {
  activeOperators: number;
  types: OperatorTypeRow[];
};

export type DepositQueue = {
  keys: number;
  eth: number;
  history: TimePoint[];
};

export type ModuleOverview = {
  module: OverviewModuleKey;
  kpi: ModuleKpi;
  stake: ModuleStake;
  operatorTypes: OperatorTypes | null;
  depositQueue: DepositQueue | null;
};

export const VALMART_PERIODS = ['7d', '1m', '6m', 'ytd', '1y'] as const;

export type ValMartPeriod = (typeof VALMART_PERIODS)[number];

export type RankChange = 'up' | 'down' | 'none';

export type ValMartRow = {
  rank: number;
  rankChange: RankChange;
  operatorId: number;
  name: string;
  /** Short operator type code, e.g. PTO */
  type: string;
  weight: number;
  share: number;
  /** Share change over the period, 0..1 (shown in percentage points) */
  shareDelta: number;
  /** Target stake allocation, ETH — definition to be confirmed */
  tsa: number;
  tsaDelta: number;
  /** Current stake allocation, ETH — definition to be confirmed */
  csa: number;
  csaDelta: number;
};

export type ValMartRanking = {
  period: ValMartPeriod;
  rows: ValMartRow[];
};
