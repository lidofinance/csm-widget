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

/** Amount in wei as a canonical decimal string */
export type Wei = string;

export type ApiProtocolStatisticsResponse = {
  bufferedEther: Wei;
  depositableEther: Wei;
  /** stETH waiting for withdrawal finalization */
  withdrawalQueue: Wei;
  /** null when the StakingRouter allocates nothing */
  nextDepositModuleId: number | null;
  /** Every module, including ones the UI does not show */
  totalStake: Wei;
  /**
   * `Lido.getTotalPooledEther()`: the protocol TVL, as stake.lido.fi shows it;
   * includes buffered and pending ether. Optional: older backends lack it.
   */
  totalPooledEther?: Wei;
  /**
   * Operator bond of every bonded module, in wei (stETH valued at the
   * response block); the sum of `modules[].bondCoverage`. Optional: older
   * backends lack it.
   */
  totalBondCoverage?: Wei;
  /** Sum of `modules[].tvl` over every module */
  totalModulesTvl?: Wei;
  /** The accounting oracle report the TVL figures come from; null before the first one */
  oracleReport?: ApiOracleReport | null;
  modules: ApiProtocolModule[];
  /** Execution-layer block of the reads; not the KAPI block of /v1/modules */
  block: ApiBlock;
};

export type ApiOracleReport = {
  refSlot: number;
  /** Unix seconds of the reference slot */
  timestamp: number;
};

export type ApiProtocolModule = {
  moduleId: number;
  /**
   * 0x02 modules: getTotalModuleStake. Others: (used − stopped keys) × 32 ETH
   * from KAPI — an approximation, not a consensus-layer balance.
   */
  activeStake: Wei;
  /**
   * The module's CL validator balance at the last oracle report
   * (`StakingRouter.getModuleValidatorsBalance`), without pending deposits.
   * Optional: older backends lack it.
   */
  tvl?: Wei | null;
  /**
   * Operator bond held by the module's accounting, in wei; null for a module
   * without bonds (Curated v1, SDVT). Optional: older backends lack it.
   */
  bondCoverage?: Wei | null;
};

/** State of the backend's keys index for one module */
export type ApiKeysIndexState = {
  block: ApiBlock;
  /** RFC 3339 */
  indexedAt: string;
};

export type ApiKeyCounts = { invalidKeys: number; duplicateKeys: number };

export type ApiKeysSummaryResponse = {
  summary: ApiKeyCounts;
  data: (ApiKeyCounts & { moduleId: number; index: ApiKeysIndexState })[];
};

export type ApiOperatorStatistics = {
  id: U256;
  active: boolean;
  name: string;
  rewardAddress: string;
  stakingLimit: U256;
  stoppedValidators: U256;
  totalSigningKeys: U256;
  usedSigningKeys: U256;
  depositableValidatorsCount: U256;
  totalWithdrawnKeys: U256 | null;
  unusedBelowStakingLimit: U256;
  unusedOverStakingLimit: U256;
};

export type ApiOperatorResponse = {
  moduleId: number;
  operator: ApiOperatorStatistics;
  keys: {
    totalKeys: number;
    usedKeys: number;
    invalidKeys: number;
    duplicateKeys: number;
  };
  /** KAPI snapshot of the operator */
  block: ApiBlock;
  /** Keys index snapshot of the key counts — a different block */
  index: ApiKeysIndexState;
};

export type ApiIndexedKey = {
  operatorIndex: U256;
  index: U256;
  key: string;
  depositSignature: string;
  used: boolean;
};

export type ApiKeyLocation = {
  moduleId: number;
  operatorIndex: U256;
  index: U256;
  used: boolean;
};

type ApiKeysPage<T> = {
  moduleId: number;
  data: T[];
  total: number;
  /** Opaque; null on the last page */
  nextCursor: string | null;
  index: ApiKeysIndexState;
};

export type ApiInvalidKeysResponse = ApiKeysPage<ApiIndexedKey>;

export type ApiDuplicateKeysResponse = ApiKeysPage<
  ApiIndexedKey & { copies: ApiKeyLocation[]; copiesTotal: number }
>;

export type ApiKeysPageParams = {
  operatorIndex?: number;
  /** 1..100; the API's default is 100 */
  limit?: number;
  cursor?: string;
};

export type ApiKeyLookupResponse = {
  pubkey: string;
  data: (ApiKeyLocation & {
    valid: boolean;
    verifiedAt: string;
    moduleIndex: ApiKeysIndexState;
  })[];
};

/** SDK `OPERATOR_TYPE` machine codes the operators list serves (v1) */
export type ApiOperatorType =
  'CSM_DEF' | 'CSM_LEA' | 'CSM_ICS' | 'CSM_IDVTC' | 'CSM2_DEF';

/** One row of `GET /v1/operators` */
export type ApiOperatorRow = {
  moduleId: number;
  /** uint256 as a decimal string */
  operatorIndex: string;
  name: string;
  rewardAddress: string;
  /** null for curated v1 and SDVT: no separate manager role */
  managerAddress: string | null;
  /** null for curated v1, SDVT and (in v1) curated v2 */
  type: ApiOperatorType | null;
  activeKeys: string;
  activeStake: Wei;
  depositableKeys: string;
  depositableStake: Wei;
  exitedKeys: string;
  exitedStake: Wei;
  /** Always null in v1: the performance-oracle source is not wired */
  strikes: number | null;
  /** null when the keys index does not cover the module; 0 is a real "no issues" */
  issues: (ApiKeyCounts & { total: number }) | null;
};

export type ApiOperatorsResponse = {
  data: ApiOperatorRow[];
  total: number;
  /** 1-based */
  page: number;
  pages: number;
  /** The KAPI operators snapshot the rows are as of */
  block: ApiBlock;
  /** The keys-index snapshot behind the issue counts; null before the first index */
  index: ApiKeysIndexState | null;
};

/** The operator whose keys get the next deposit */
export type ApiQueueOperator = {
  /** uint256 as a decimal string */
  operatorIndex: string;
  /** null when the operator has no name in the snapshot */
  name: string | null;
};

export type ApiModuleQueueResponse = {
  moduleId: number;
  /** null for an empty queue or a module without one */
  nextOperator: ApiQueueOperator | null;
  /** null for a module without a queue; an empty queue is `{keys: "0", eth: "0"}` */
  depositQueue: { keys: string; eth: Wei } | null;
  /** The EL block the queue head was read at */
  block: ApiBlock;
  /** When the operators snapshot behind the total was refreshed; can be older than `block` */
  sampledAt: string;
};

/** One point per UTC day: the last oracle report of that day */
export type ApiTvlPoint = {
  /** Unix seconds of the oracle report */
  timestamp: number;
  tvl: Wei;
};

/** A day without an oracle report has no point: gaps are real */
export type ApiTvlHistoryResponse = {
  /** Unix seconds; the window the points were read for */
  from: number;
  to: number;
  points: ApiTvlPoint[];
};

export type ApiTvlHistoryWindow = {
  /** Unix seconds */
  from: number;
  to: number;
};
