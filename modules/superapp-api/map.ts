import { SUPERAPP_ERROR_CODES, SuperappApiError } from './client';
import type {
  ApiModule,
  ApiProtocolStatisticsResponse,
  ApiStatisticsCounters,
  U256,
  Wei,
} from './types';

/** ETH per deposited key: the 32 ETH entry, 0x02 modules included */
export const ETH_PER_KEY = 32;

/** Max effective balance of a 0x02 validator: the capacity of one 0x02 key */
export const MAX_EFFECTIVE_BALANCE_0X02 = 2048;

/** ETH one key can hold in the module: 2048 for 0x02, 32 otherwise */
export const keyCapacityOf = (module: ApiModule): number =>
  module.withdrawalCredentialsType === 2
    ? MAX_EFFECTIVE_BALANCE_0X02
    : ETH_PER_KEY;

const BASIS_POINTS = 10_000;

/**
 * Counters are decimal strings; the overview screens show plain numbers.
 * Anything but a canonical decimal fails, so a broken answer never shows as 0.
 */
export const toNumber = (value: U256): number => {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new SuperappApiError('', null, SUPERAPP_ERROR_CODES.invalidResponse);
  }
  return Number(value);
};

/**
 * Validators deposited and not gone: minus the withdrawn keys when the module
 * reports them, else minus the exited ones (legacy `calcActive`)
 */
export const activeKeysOf = (stats: ApiStatisticsCounters): number =>
  Math.max(
    0,
    toNumber(stats.usedSigningKeys) -
      toNumber(stats.totalWithdrawnKeys ?? stats.stoppedValidators),
  );

/** Stake share limit as 0..1; 100 % means unlimited (null) */
export const stakeShareLimitOf = (module: ApiModule): number | null =>
  module.targetShare >= BASIS_POINTS ? null : module.targetShare / BASIS_POINTS;

/** DAO (treasury) fee as 0..1 */
export const daoFeeOf = (module: ApiModule): number =>
  module.treasuryFee / BASIS_POINTS;

/** Unix seconds of the last deposit; null before the first one */
export const lastDepositAtOf = (module: ApiModule): number | null =>
  module.lastDepositAt > 0 ? module.lastDepositAt : null;

/** Depositable keys and the ETH they can take: × 32, or × 2048 for 0x02 */
export const depositableKeysOf = (
  stats: ApiStatisticsCounters,
  ethPerKey = ETH_PER_KEY,
) => {
  const keys = toNumber(stats.depositableValidatorsCount);
  return { keys, eth: keys * ethPerKey };
};

const WEI_PER_ETH = 10n ** 18n;

/**
 * Wei (decimal string) to ETH. Through BigInt: a protocol total of 2.3e24 wei
 * is beyond Number's exact range, ETH figures on the screens are not.
 */
export const weiToEth = (value: Wei): number => {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new SuperappApiError('', null, SUPERAPP_ERROR_CODES.invalidResponse);
  }
  const wei = BigInt(value);
  return Number(wei / WEI_PER_ETH) + Number(wei % WEI_PER_ETH) / 1e18;
};

/** Active stake of a module in ETH; null without protocol figures or a row for it */
export const activeStakeOf = (
  protocol: ApiProtocolStatisticsResponse | null,
  moduleId: number,
): number | null => {
  const row = protocol?.modules.find((item) => item.moduleId === moduleId);
  return row ? weiToEth(row.activeStake) : null;
};

/** TVL of a module in ETH (its CL balance at the last oracle report); null when not served */
export const moduleTvlOf = (
  protocol: ApiProtocolStatisticsResponse | null,
  moduleId: number,
): number | null => {
  const tvl = protocol?.modules.find((item) => item.moduleId === moduleId)?.tvl;
  return tvl == null ? null : weiToEth(tvl);
};

/** Protocol TVL in ETH (total pooled ether); null when not served */
export const protocolTvlOf = (
  protocol: ApiProtocolStatisticsResponse | null,
): number | null =>
  protocol?.totalPooledEther == null
    ? null
    : weiToEth(protocol.totalPooledEther);

/** Unix seconds of the oracle report behind the TVL figures; null when unknown */
export const tvlAsOfOf = (
  protocol: ApiProtocolStatisticsResponse | null,
): number | null => protocol?.oracleReport?.timestamp ?? null;

/** Marks a module that holds no operator bond (Curated v1, SDVT) */
export const NO_BOND = 'no-bond' as const;

/**
 * Operator bond of a module in ETH; `NO_BOND` for a module without bonds;
 * null when not served (no figures, no row, or an older backend).
 */
export const bondCoverageOf = (
  protocol: ApiProtocolStatisticsResponse | null,
  moduleId: number,
): number | typeof NO_BOND | null => {
  const row = protocol?.modules.find((item) => item.moduleId === moduleId);
  if (row?.bondCoverage === undefined) return null;
  return row.bondCoverage === null ? NO_BOND : weiToEth(row.bondCoverage);
};

/** Operator bond of the whole protocol in ETH; null when not served */
export const protocolBondCoverageOf = (
  protocol: ApiProtocolStatisticsResponse | null,
): number | null =>
  protocol?.totalBondCoverage == null
    ? null
    : weiToEth(protocol.totalBondCoverage);

export type ModuleCapacityFigures = {
  /** ETH the module can still take; null when a needed figure is missing */
  availableCapacity: number | null;
  /** 0x02 only: ETH its active keys can still take by top-ups; null otherwise or when unknown */
  topUpCapacity: number | null;
  depositableKeys: { keys: number; eth: number };
};

/**
 * Capacity of a module, as the legacy UI computes it (`availableCapacityRow`,
 * `calculateTotalTopUpCapacity`). A module with a 0 % stake share limit takes
 * no new deposits, so its capacity is 0.
 * - 0x02: depositable keys × 2048 plus the top-up room of active keys,
 *   active keys × 2048 − active stake. Needs `activeStake`.
 * - Others: depositable keys × 32.
 */
export const moduleCapacityOf = (
  module: ApiModule,
  stats: ApiStatisticsCounters,
  activeStake: number | null,
): ModuleCapacityFigures => {
  const keyCapacity = keyCapacityOf(module);
  const depositableKeys = depositableKeysOf(stats, keyCapacity);
  const closed = module.targetShare === 0;

  if (module.withdrawalCredentialsType !== 2) {
    return {
      availableCapacity: closed ? 0 : depositableKeys.eth,
      topUpCapacity: null,
      depositableKeys,
    };
  }

  if (closed) {
    return { availableCapacity: 0, topUpCapacity: 0, depositableKeys };
  }
  if (activeStake === null) {
    return { availableCapacity: null, topUpCapacity: null, depositableKeys };
  }
  // Below 0 when the stake runs ahead of the keys (separate snapshots, exits
  // accounted at different times); no room is left then, so 0
  const topUpCapacity = Math.max(
    0,
    activeKeysOf(stats) * keyCapacity - activeStake,
  );
  return {
    availableCapacity: depositableKeys.eth + topUpCapacity,
    topUpCapacity,
    depositableKeys,
  };
};
