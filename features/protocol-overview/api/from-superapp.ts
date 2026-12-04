import {
  activeKeysOf,
  depositableKeysOf,
  getOverviewModuleKey,
  lastDepositAtOf,
  stakeShareLimitOf,
  toNumber,
  type ApiModule,
  type ApiModulesResponse,
  type ApiModulesStatisticsResponse,
  type ApiStatisticsCounters,
  SUPERAPP_ERROR_CODES,
  SuperappApiError,
} from 'modules/superapp-api';

import {
  OVERVIEW_MODULE_KEYS,
  type ModuleStats,
  type OverviewModuleKey,
  type ProtocolOverview,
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

const toModuleStats = ({ key, module, stats }: KnownModule): ModuleStats => ({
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
  activeStake: null,
});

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
 * active keys, deposit capacity, the last deposit and stake share limits.
 * Everything the API has no source for yet is `null` (atlas: csm-widget
 * research, superapp API coverage).
 */
export const overviewFromSuperapp = (
  chainId: number,
  modules: ApiModulesResponse,
  statistics: ApiModulesStatisticsResponse,
): ProtocolOverview => {
  const known = knownModules(chainId, modules, statistics);
  const rows = known.map(toModuleStats);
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
      bufferedEther: null,
      depositableEther: null,
      withdrawalQueue: null,
    },
    stake: null,
    modules: rows,
    queues: null,
    clients: null,
    geo: null,
    infra: null,
  };
};
