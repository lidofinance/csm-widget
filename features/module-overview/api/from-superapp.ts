import type { OverviewModuleKey } from 'features/protocol-overview/types';
import {
  activeKeysOf,
  daoFeeOf,
  depositableKeysOf,
  lastDepositAtOf,
  stakeShareLimitOf,
  activeStakeOf,
  toNumber,
  weiToEth,
  type ApiModule,
  type ApiProtocolStatisticsResponse,
  type ApiStatisticsCounters,
} from 'modules/superapp-api';

import type { ModuleOverview } from '../types';

/**
 * A module page from node-operators-superapp-backend: active operators, the
 * DAO fee, active and depositable keys, the last deposit and the stake share
 * limit from KAPI; active stake and the protocol total from the protocol
 * figures, `null` when that route failed. Everything the API has no source
 * for yet is `null` (atlas: csm-widget research, superapp API coverage).
 */
export const moduleFromSuperapp = (
  key: OverviewModuleKey,
  module: ApiModule,
  stats: ApiStatisticsCounters,
  protocol: ApiProtocolStatisticsResponse | null,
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
      activeStake: activeStakeOf(protocol, module.id),
      // 0x02 modules also take top-ups, which the API does not report yet
      availableCapacity: is0x01 ? depositable.eth : null,
      topUpCapacity: null,
      depositableKeys: depositable,
      stakeShareLimit: stakeShareLimitOf(module),
      // The whole protocol, Sandbox included: the module's share of the protocol
      protocolStake: protocol ? weiToEth(protocol.totalStake) : null,
    },
    operatorTypes: null,
    depositQueue: null,
  };
};
