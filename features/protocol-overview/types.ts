// Data contract of the Protocol Overview screen.
// The API is designed after the UI: these types are the proposal it starts from.
// Amounts are in ETH as plain numbers — the screen shows rounded protocol-level totals.
//
// `null` marks data node-operators-superapp-backend does not serve yet (see
// the atlas: csm-widget research, superapp API coverage); the screen shows it
// as "not available yet". Fields where `null` has another meaning say so.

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
  /** Total pooled ether, as stake.lido.fi shows it */
  tvl: number | null;
  /** Unix seconds of the oracle report the TVL comes from; null when unknown */
  tvlAsOf: number | null;
  tvlHistory: TimePoint[];
  performance: {
    /** 0..1 */
    value: number;
    /** Difference with the network average, 0..1; negative when below */
    networkDelta: number;
    sourceName: string;
    sourceHref: string;
  } | null;
  activeOperators: number;
  gini: number | null;
  countries: number | null;
};

export type GeneralStats = {
  bondCoverage: number | null;
  availableCapacity: {
    keys: number;
    eth: number;
    /** `eth` misses 0x02 top-ups that could not be computed: a lower bound */
    isLowerBound?: boolean;
  };
  /** null before the first deposit */
  lastDeposit: { timestamp: number; module: OverviewModuleKey } | null;
  /** Wei: shown with FormatToken, which keeps small amounts (0.0367, not 0.0) */
  bufferedEther: bigint | null;
  /** Wei */
  depositableEther: bigint | null;
  /** Wei */
  withdrawalQueue: bigint | null;
};

/** The chart: protocol TVL split by module, from the last oracle report */
export type TvlDistribution = {
  /** Total pooled ether: 100 % of the chart */
  total: number;
  /** Each module's CL validator balance */
  modules: { module: OverviewModuleKey; tvl: number }[];
  /** `total` minus the modules above: buffered and pending ether, modules the UI does not show; never negative */
  other: number;
  /** Unix seconds of the oracle report; null when unknown */
  asOf: number | null;
};

export type StakeDistribution = {
  /** null when the API does not serve TVL yet */
  tvl: TvlDistribution | null;
  /** Active stake of the whole protocol, including modules the UI does not show; for stake share limits */
  protocolStake: number;
  nextDepositModule: OverviewModuleKey | null;
};

export type ModuleStats = {
  module: OverviewModuleKey;
  operators: number;
  activeKeys: number;
  /** ETH; `'no-bond'` for a module without bonds (Curated v1, SDVT) */
  bondCoverage: number | 'no-bond' | null;
  /** 0..1 */
  performance: number | null;
  activeStake: number | null;
  availableCapacity: number | null;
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
  stake: StakeDistribution | null;
  modules: ModuleStats[];
  queues: QueueStats | null;
  clients: ClientDistribution | null;
  geo: GeoDistribution | null;
  infra: InfraDistribution | null;
};
