export const WRAPPED_MODULES = ['CSM', 'CSM_02'] as const;

export type WrappedModule = (typeof WRAPPED_MODULES)[number];

export type Identity =
  | 'PROOF_OF_COOL'
  | 'BLOCK_WHISPERER'
  | 'SLOT_SPOTTER'
  | 'BLOCK_ROMANTIC'
  | 'KEY_MULTIPLIER'
  | 'KEY_PERSONALITY'
  | 'EPOCH_OPTIMIST';

export type OperatorType = 'ICS' | 'IDVTC';

export type OperatorStats = {
  activeDays: number;
  keysUploaded: number;
  blocksProposed: number;
  blocksMissed: number;
  rewardsWei: string;
  outperformanceX: number | null;
  avgPerformanceBp: number | null;
  monthlyPerformanceBp: (number | null)[];
  bestMonth: number | null;
  performancePercentile: number | null;
  queueDays: number | null;
  strikes: number;
  operatorType: OperatorType | null;
  identity: Identity;
};

export type ShareCard = Pick<
  OperatorStats,
  | 'identity'
  | 'operatorType'
  | 'activeDays'
  | 'rewardsWei'
  | 'avgPerformanceBp'
  | 'blocksProposed'
  | 'keysUploaded'
>;

export type TypeNetworkStats = {
  operators: number | null;
  acceptanceRatePct: number | null;
};

export type WrappedNetwork = Record<OperatorType, TypeNetworkStats>;

export type WrappedFrame = {
  module: WrappedModule;
  refSlot: number;
  start: string;
  end: string;
};

export type WrappedFile = {
  version: 1;
  year: number;
  generatedAt: string;
  frames: WrappedFrame[];
  network: WrappedNetwork;
  operators: Record<WrappedModule, Record<string, OperatorStats>>;
};

export type WrappedApiResponse = {
  network: WrappedNetwork;
  operator: OperatorStats | null;
  shareToken: string | null;
};
