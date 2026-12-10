import {
  activeKeysOf,
  getOverviewModuleKey,
  moduleCapacityOf,
  lastDepositAtOf,
  stakeShareLimitOf,
  toNumber,
  activeStakeOf,
  bondCoverageOf,
  protocolBondCoverageOf,
  moduleTvlOf,
  protocolTvlOf,
  tvlAsOfOf,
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
  type TvlDistribution,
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
  availableCapacity: moduleCapacityOf(
    module,
    stats,
    activeStakeOf(protocol, module.id),
  ).availableCapacity,
  bondCoverage: bondCoverageOf(protocol, module.id),
  performance: null,
  activeStake: activeStakeOf(protocol, module.id),
});

/**
 * Total pooled ether split by module TVL; what the modules the UI shows do
 * not cover (buffered and pending ether, Sandbox on Hoodi) is "other". null
 * when the API does not serve TVL, or misses it for a shown module: a chart
 * without that module would read as a smaller share for the others.
 */
const toTvlDistribution = (
  known: KnownModule[],
  protocol: ApiProtocolStatisticsResponse,
): TvlDistribution | null => {
  const total = protocolTvlOf(protocol);
  if (total === null) return null;
  const modules: TvlDistribution['modules'] = [];
  for (const { key, module } of known) {
    const tvl = moduleTvlOf(protocol, module.id);
    if (tvl === null) return null;
    modules.push({ module: key, tvl });
  }
  const covered = modules.reduce((sum, { tvl }) => sum + tvl, 0);
  return {
    total,
    modules,
    // Reports and the pool can disagree for a moment: no negative slice
    other: Math.max(0, total - covered),
    asOf: tvlAsOfOf(protocol),
  };
};

const toStakeDistribution = (
  chainId: number,
  known: KnownModule[],
  protocol: ApiProtocolStatisticsResponse,
): StakeDistribution => {
  const nextId = protocol.nextDepositModuleId;
  return {
    tvl: toTvlDistribution(known, protocol),
    protocolStake: weiToEth(protocol.totalStake),
    // An id the UI does not know cannot be shown as the next module
    nextDepositModule:
      nextId === null ? null : (getOverviewModuleKey(chainId, nextId) ?? null),
  };
};

/**
 * Protocol capacity: depositable keys of the modules that take deposits, and
 * the ETH all of them can take. A 0x02 module whose top-up is unknown (the
 * protocol route failed) adds only its depositable keys, and the sum is
 * flagged as a lower bound instead of becoming "not available".
 */
const totalCapacityOf = (
  known: KnownModule[],
  protocol: ApiProtocolStatisticsResponse | null,
) =>
  known.reduce(
    (sum, { module, stats }) => {
      const figures = moduleCapacityOf(
        module,
        stats,
        activeStakeOf(protocol, module.id),
      );
      const open = module.targetShare > 0;
      return {
        keys: sum.keys + (open ? figures.depositableKeys.keys : 0),
        eth:
          sum.eth +
          (figures.availableCapacity ??
            (open ? figures.depositableKeys.eth : 0)),
        isLowerBound: sum.isLowerBound || figures.availableCapacity === null,
      };
    },
    { keys: 0, eth: 0, isLowerBound: false },
  );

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
 * KAPI; buffered and depositable ether, the withdrawal queue, stake and TVL
 * from the protocol figures, which are `null` when that route failed. Everything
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
  // Kept in wei: the validator has checked these are decimal wei strings
  const ether = (pick: (p: ApiProtocolStatisticsResponse) => string) =>
    protocol ? BigInt(pick(protocol)) : null;
  const capacity = totalCapacityOf(known, protocol);

  return {
    kpi: {
      tvl: protocolTvlOf(protocol),
      tvlAsOf: tvlAsOfOf(protocol),
      tvlHistory: [],
      performance: null,
      activeOperators: rows.reduce((sum, row) => sum + row.operators, 0),
      gini: null,
      countries: null,
    },
    general: {
      // Every bonded module, Sandbox included if it has bonds
      bondCoverage: protocolBondCoverageOf(protocol),
      availableCapacity: capacity,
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
