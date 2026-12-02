// Draft data contract for the Protocol Overview screen.
// The API is designed after the UI: these types are the proposal it starts from.
// Amounts are in ETH as plain numbers — the screen shows rounded protocol-level totals.

export type TimePoint = {
  /** Unix seconds */
  timestamp: number;
  value: number;
};

export const OVERVIEW_MODULE_KEYS = [
  'curated-v1',
  'curated-v2',
  'csm',
  'csm-0x02',
  'sdvt',
] as const;

export type OverviewModuleKey = (typeof OVERVIEW_MODULE_KEYS)[number];

export type ProtocolKpi = {
  tvl: number;
  tvlHistory: TimePoint[];
  performance: {
    /** 0..1 */
    value: number;
    /** Difference with the network average, 0..1; negative when below */
    networkDelta: number;
    sourceName: string;
    sourceHref: string;
  };
  activeOperators: number;
  gini: number;
  countries: number;
};

export type GeneralStats = {
  bondCoverage: number;
  availableCapacity: { keys: number; eth: number };
  lastDeposit: { timestamp: number; module: OverviewModuleKey } | null;
  bufferedEther: number;
  depositableEther: number;
  withdrawalQueue: number;
};

export type StakeDistribution = {
  totalStake: number;
  modules: { module: OverviewModuleKey; stake: number }[];
  nextDepositModule: OverviewModuleKey | null;
};

export type ModuleStats = {
  module: OverviewModuleKey;
  operators: number;
  activeKeys: number;
  bondCoverage: number | null;
  /** 0..1 */
  performance: number | null;
  activeStake: number;
  availableCapacity: number;
  /** Stake share limit, 0..1; null means unlimited */
  stakeShareLimit: number | null;
};

export type QueueStats = {
  entryQueueDays: number;
  entryQueueHistory: TimePoint[];
  withdrawalHours: number;
  withdrawalHistory: TimePoint[];
};

export type DistributionItem = {
  name: string;
  /** 0..1 */
  share: number;
};

export type ClientDistribution = {
  execution: { validators: number; clients: DistributionItem[] };
  consensus: { validators: number; clients: DistributionItem[] };
};

export type GeoDistribution = {
  /** ISO 3166-1 alpha-2 → node operators count */
  operatorsByCountry: Record<string, number>;
};

export type InfraSiteType = 'public-cloud' | 'co-location' | 'on-premises';

export type InfraRow = {
  name: string;
  keys: number;
  stake: number;
  /** 0..1 */
  share: number;
};

export type InfraDistribution = {
  activeKeys: number;
  sites: (InfraRow & { type: InfraSiteType; providers?: InfraRow[] })[];
};

export type ProtocolOverview = {
  kpi: ProtocolKpi;
  general: GeneralStats;
  stake: StakeDistribution;
  modules: ModuleStats[];
  queues: QueueStats;
  clients: ClientDistribution;
  geo: GeoDistribution;
  infra: InfraDistribution;
};
