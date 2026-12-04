import { SUPERAPP_ERROR_CODES, SuperappApiError } from './client';
import type { ApiModule, ApiStatisticsCounters, U256 } from './types';

/** ETH per deposited key: the 32 ETH entry, 0x02 modules included */
export const ETH_PER_KEY = 32;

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

/** Validators deposited and not exited */
export const activeKeysOf = (stats: ApiStatisticsCounters): number =>
  Math.max(
    0,
    toNumber(stats.usedSigningKeys) - toNumber(stats.stoppedValidators),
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

export const depositableKeysOf = (stats: ApiStatisticsCounters) => {
  const keys = toNumber(stats.depositableValidatorsCount);
  return { keys, eth: keys * ETH_PER_KEY };
};
