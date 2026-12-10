import type { OverviewModuleKey } from 'features/protocol-overview/types';
import {
  activeKeysOf,
  daoFeeOf,
  depositableKeysOf,
  lastDepositAtOf,
  moduleCapacityOf,
  stakeShareLimitOf,
  activeStakeOf,
  moduleTvlOf,
  tvlAsOfOf,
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
 * limit from KAPI; TVL, active stake and the protocol total from the protocol
 * figures, `null` when that route failed. Everything the API has no source
 * for yet is `null` (atlas: csm-widget research, superapp API coverage).
 */
export const moduleFromSuperapp = (
  key: OverviewModuleKey,
  module: ApiModule,
  stats: ApiStatisticsCounters,
  protocol: ApiProtocolStatisticsResponse | null,
): ModuleOverview => {
  const activeStake = activeStakeOf(protocol, module.id);
  const capacity = moduleCapacityOf(module, stats, activeStake);
  return {
    module: key,
    kpi: {
      tvl: moduleTvlOf(protocol, module.id),
      tvlAsOf: tvlAsOfOf(protocol),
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
      activeStake,
      availableCapacity: capacity.availableCapacity,
      topUpCapacity: capacity.topUpCapacity,
      depositableKeys: capacity.depositableKeys,
      stakeShareLimit: stakeShareLimitOf(module),
      // The whole protocol, Sandbox included: the module's share of the protocol
      protocolStake: protocol ? weiToEth(protocol.totalStake) : null,
    },
    operatorTypes: null,
    // Keys waiting for the initial 32 ETH deposit, 0x02 included (team,
    // 2026-12-06); no history source yet. Shown where the page has the block.
    depositQueue: { ...depositableKeysOf(stats), history: [] },
  };
};
