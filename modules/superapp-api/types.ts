// Response shapes of node-operators-superapp-backend (its api/openapi.yaml,
// served at GET /openapi.json). Hand-written: only the fields the overview
// screens read. Integers wider than 2^53 are decimal strings (`U256`).

/** Unsigned integer as a canonical decimal string */
export type U256 = string;

export type ApiBlock = {
  number: number;
  hash: string;
  /** Unix seconds */
  timestamp: number;
};

export type ApiModule = {
  id: number;
  nonce: U256;
  type: string;
  stakingModuleAddress: string;
  /** Basis points */
  moduleFee: number;
  /** Basis points */
  treasuryFee: number;
  /** Stake share limit, basis points; 10000 is 100 % */
  targetShare: number;
  /** 0 active, 1 deposits paused, 2 stopped */
  status: number;
  name: string;
  /** Unix seconds; 0 before the first deposit */
  lastDepositAt: number;
  lastDepositBlock: number;
  exitedValidatorsCount: U256;
  active: boolean;
  /** 1 is 0x01, 2 is 0x02 */
  withdrawalCredentialsType: 1 | 2;
  lastChangedBlockHash: string;
};

export type ApiModulesResponse = {
  data: ApiModule[];
  block: ApiBlock;
};

export type ApiStatisticsCounters = {
  nodeOperatorsCount: U256;
  activeNodeOperatorsCount: U256;
  totalSigningKeys: U256;
  usedSigningKeys: U256;
  unusedSigningKeys: U256;
  stakingLimit: U256;
  /** Exited validators, as the module contract reports them */
  stoppedValidators: U256;
  unusedBelowStakingLimit: U256;
  unusedOverStakingLimit: U256;
  depositableValidatorsCount: U256;
  totalWithdrawnKeys: U256 | null;
};

export type ApiModulesStatisticsResponse = {
  summary: ApiStatisticsCounters;
  data: { moduleId: number; stats: ApiStatisticsCounters }[];
  block: ApiBlock;
};

export type ApiStatusResponse = {
  version: string;
  commit: string;
  /** Chain this backend is configured for */
  chainId: number;
};
