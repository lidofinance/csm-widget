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
  type ApiModuleQueueResponse,
  type ApiProtocolStatisticsResponse,
  type ApiStatisticsCounters,
} from 'modules/superapp-api';

import { QUEUE_EMPTY, QUEUE_UNAVAILABLE, type ModuleOverview } from '../types';

/**
 * The queue route's answer: `null` when the module has no queue route,
 * `QUEUE_ROUTE_FAILED` when the request failed.
 */
export const QUEUE_ROUTE_FAILED = 'failed';
export type QueueRouteResult =
  ApiModuleQueueResponse | typeof QUEUE_ROUTE_FAILED | null;

/**
 * The queue from the queue route; without it (no route for the module, or it
 * failed) the depositable keys at 32 ETH each, the figure the route also
 * serves (team, 2026-12-06).
 */
const depositQueueOf = (
  stats: ApiStatisticsCounters,
  queue: QueueRouteResult,
): ModuleOverview['depositQueue'] => {
  if (!queue || queue === QUEUE_ROUTE_FAILED)
    return { ...depositableKeysOf(stats), history: [] };
  if (!queue.depositQueue) return null;
  return {
    keys: toNumber(queue.depositQueue.keys),
    eth: weiToEth(queue.depositQueue.eth),
    history: [],
  };
};

const nextOperatorOf = (
  queue: QueueRouteResult,
): ModuleOverview['stake']['nextOperator'] => {
  if (!queue) return null;
  if (queue === QUEUE_ROUTE_FAILED) return QUEUE_UNAVAILABLE;
  if (queue.nextOperator) {
    return {
      id: toNumber(queue.nextOperator.operatorIndex),
      // An empty name would render as a blank label: show the id instead
      name: queue.nextOperator.name || null,
    };
  }
  return queue.depositQueue?.keys === '0' ? QUEUE_EMPTY : null;
};

/**
 * A module page from node-operators-superapp-backend: active operators, the
 * DAO fee, active and depositable keys, the last deposit and the stake share
 * limit from KAPI; TVL, active stake and the protocol total from the protocol
 * figures, `null` when that route failed; the deposit queue and the next
 * operator from the queue route (the counters and no next operator when it
 * failed). Everything the API has no source for yet is `null` (atlas:
 * csm-widget research, superapp API coverage).
 */
export const moduleFromSuperapp = (
  key: OverviewModuleKey,
  module: ApiModule,
  stats: ApiStatisticsCounters,
  protocol: ApiProtocolStatisticsResponse | null,
  queue: QueueRouteResult = null,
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
      nextOperator: nextOperatorOf(queue),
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
    depositQueue: depositQueueOf(stats, queue),
  };
};
