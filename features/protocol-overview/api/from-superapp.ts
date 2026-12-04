import {
  activeKeysOf,
  depositableKeysOf,
  getOverviewModuleKey,
  lastDepositAtOf,
  stakeShareLimitOf,
  toNumber,
  activeStakeOf,
  weiToEth,
  type ApiModule,
  type ApiModulesResponse,
  type ApiModulesStatisticsResponse,
  type ApiProtocolStatisticsResponse,
  type ApiStatisticsCounters,
  SUPERAPP_ERROR_CODES,
  SuperappApiError,
} from 'modules/superapp-api';

import {
  OVERVIEW_MODULE_KEYS,
  type ModuleStats,
  type OverviewModuleKey,
  type ProtocolOverview,
  type StakeDistribution,
} from '../types';

type KnownModule = {
  key: OverviewModuleKey;
  module: ApiModule;
  stats: ApiStatisticsCounters;
};

const fail = (path: string) =>
  new SuperappApiError(path, null, SUPERAPP_ERROR_CODES.moduleNotFound);

// Modules the UI has no key for (Sandbox on Hoodi) are left out. A known
// module without statistics fails the page: totals without it would undercount.
const knownModules = (
  chainId: number,
  modules: ApiModulesResponse,
  statistics: ApiModulesStatisticsResponse,
): KnownModule[] => {
  const known = modules.data
    .flatMap((module) => {
      const key = getOverviewModuleKey(chainId, module.id);
      if (!key) return [];
      const stats = statistics.data.find(
        ({ moduleId }) => moduleId === module.id,
      )?.stats;
      if (!stats) throw fail('/v1/modules/statistics');
      return [{ key, module, stats }];
    })
    .sort(
      (a, b) =>
        OVERVIEW_MODULE_KEYS.indexOf(a.key) -
        OVERVIEW_MODULE_KEYS.indexOf(b.key),
    );
  // No module the UI knows: another chain or an empty answer, not "0 operators"
  if (known.length === 0) throw fail('/v1/modules');
  return known;
};

const toModuleStats = (
  { key, module, stats }: KnownModule,
  protocol: ApiProtocolStatisticsResponse | null,
): ModuleStats => ({
  module: key,
  operators: toNumber(stats.activeNodeOperatorsCount),
  activeKeys: activeKeysOf(stats),
  stakeShareLimit: stakeShareLimitOf(module),
  // 0x02 modules also take top-ups, which the API does not report yet
  availableCapacity:
    module.withdrawalCredentialsType === 1
      ? depositableKeysOf(stats).eth
      : null,
  bondCoverage: null,
  performance: null,
  activeStake: activeStakeOf(protocol, module.id),
});

const toStakeDistribution = (
  chainId: number,
  known: KnownModule[],
  protocol: ApiProtocolStatisticsResponse,
): StakeDistribution => {
  const modules = known.flatMap(({ key, module }) => {
    const stake = activeStakeOf(protocol, module.id);
    return stake === null ? [] : [{ module: key, stake }];
  });
  const nextId = protocol.nextDepositModuleId;
  return {
    // The chart shows the modules the UI knows, so their shares add up to
    // 100 %; the API total also counts the others (Sandbox on Hoodi)
    totalStake: modules.reduce((sum, { stake }) => sum + stake, 0),
    protocolStake: weiToEth(protocol.totalStake),
    modules,
    // An id the UI does not know cannot be shown as the next module
    nextDepositModule:
      nextId === null ? null : (getOverviewModuleKey(chainId, nextId) ?? null),
  };
};

const latestDeposit = (known: KnownModule[]) =>
  known
    .map(({ key, module }) => ({
      module: key,
      timestamp: lastDepositAtOf(module),
    }))
    .filter((d): d is { module: OverviewModuleKey; timestamp: number } =>
      Boolean(d.timestamp),
    )
    .sort((a, b) => b.timestamp - a.timestamp)[0] ?? null;

/**
 * The Protocol Overview from node-operators-superapp-backend: operator counts,
 * active keys, deposit capacity, the last deposit and stake share limits from
 * KAPI; buffered and depositable ether, the withdrawal queue and stake from
 * the protocol figures, which are `null` when that route failed. Everything
 * the API has no source for yet is `null` (atlas: csm-widget research,
 * superapp API coverage).
 */
export const overviewFromSuperapp = (
  chainId: number,
  modules: ApiModulesResponse,
  statistics: ApiModulesStatisticsResponse,
  protocol: ApiProtocolStatisticsResponse | null,
): ProtocolOverview => {
  const known = knownModules(chainId, modules, statistics);
  const rows = known.map((item) => toModuleStats(item, protocol));
  const ether = (pick: (p: ApiProtocolStatisticsResponse) => string) =>
    protocol ? weiToEth(pick(protocol)) : null;
  const depositable = known.reduce(
    (sum, { stats }) => {
      const { keys, eth } = depositableKeysOf(stats);
      return { keys: sum.keys + keys, eth: sum.eth + eth };
    },
    { keys: 0, eth: 0 },
  );

  return {
    kpi: {
      tvl: null,
      tvlHistory: [],
      performance: null,
      activeOperators: rows.reduce((sum, row) => sum + row.operators, 0),
      gini: null,
      countries: null,
    },
    general: {
      bondCoverage: null,
      availableCapacity: depositable,
      lastDeposit: latestDeposit(known),
      bufferedEther: ether((p) => p.bufferedEther),
      depositableEther: ether((p) => p.depositableEther),
      withdrawalQueue: ether((p) => p.withdrawalQueue),
    },
    stake: protocol ? toStakeDistribution(chainId, known, protocol) : null,
    modules: rows,
    queues: null,
    clients: null,
    geo: null,
    infra: null,
  };
};
