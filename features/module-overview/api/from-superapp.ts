import type { OverviewModuleKey } from 'features/protocol-overview/types';
import {
  activeKeysOf,
  daoFeeOf,
  depositableKeysOf,
  lastDepositAtOf,
  stakeShareLimitOf,
  toNumber,
  type ApiModule,
  type ApiStatisticsCounters,
} from 'modules/superapp-api';

import type { ModuleOverview } from '../types';

/**
 * A module page from node-operators-superapp-backend: active operators, the
 * DAO fee, active and depositable keys, the last deposit and the stake share
 * limit. Everything the API has no source for yet is `null` (atlas:
 * csm-widget research, superapp API coverage).
 */
export const moduleFromSuperapp = (
  key: OverviewModuleKey,
  module: ApiModule,
  stats: ApiStatisticsCounters,
): ModuleOverview => {
  const depositable = depositableKeysOf(stats);
  const is0x01 = module.withdrawalCredentialsType === 1;
  return {
    module: key,
    kpi: {
      tvl: null,
      tvlHistory: [],
      performance: null,
      activeOperators: toNumber(stats.activeNodeOperatorsCount),
      gini: null,
      daoFee: daoFeeOf(module),
    },
    stake: {
      activeKeys: activeKeysOf(stats),
      activeKeysDelta: null,
      lastDepositAt: lastDepositAtOf(module),
      nextOperator: null,
      activeStakeHistory: [],
      activeStakeSource: null,
      activeStake: null,
      // 0x02 modules also take top-ups, which the API does not report yet
      availableCapacity: is0x01 ? depositable.eth : null,
      topUpCapacity: null,
      depositableKeys: depositable,
      stakeShareLimit: stakeShareLimitOf(module),
      protocolStake: null,
    },
    operatorTypes: null,
    depositQueue: null,
  };
};
