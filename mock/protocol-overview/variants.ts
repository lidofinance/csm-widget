import { PROTOCOL_OVERVIEW_STUB } from 'features/protocol-overview/api/stub';
import type { ProtocolOverview } from 'features/protocol-overview/types';

export type ProtocolOverviewVariant =
  'default' | 'loading' | 'empty' | 'over-limit' | 'no-history';

export const PROTOCOL_OVERVIEW_VARIANTS: ProtocolOverviewVariant[] = [
  'default',
  'loading',
  'empty',
  'over-limit',
  'no-history',
];

export const parseProtocolOverviewVariant = (
  value: unknown,
): ProtocolOverviewVariant =>
  PROTOCOL_OVERVIEW_VARIANTS.find((variant) => variant === value) ?? 'default';

const base = PROTOCOL_OVERVIEW_STUB;

const EMPTY: ProtocolOverview = {
  kpi: { ...base.kpi, tvlHistory: [] },
  general: { ...base.general, lastDeposit: null },
  stake: {
    tvl: { total: 0, modules: [], other: 0, asOf: null },
    protocolStake: 0,
    nextDepositModule: null,
  },
  modules: [],
  queues: { ...base.queues, entryQueueHistory: [], withdrawalHistory: [] },
  clients: {
    execution: { validators: 0, clients: [] },
    consensus: { validators: 0, clients: [] },
  },
  geo: { operatorsByCountry: {} },
  infra: { activeKeys: 0, sites: [] },
};

// Every limited module is over its stake share limit
const OVER_LIMIT: ProtocolOverview = {
  ...base,
  modules: base.modules.map((module) =>
    module.stakeShareLimit === null
      ? module
      : {
          ...module,
          activeStake: base.stake.protocolStake * 0.14,
          availableCapacity: base.stake.protocolStake * 0.05,
        },
  ),
};

const NO_HISTORY: ProtocolOverview = {
  ...base,
  kpi: { ...base.kpi, tvlHistory: [] },
  queues: { ...base.queues, entryQueueHistory: [], withdrawalHistory: [] },
};

/** `null` keeps the query pending */
export const VARIANTS: Record<
  ProtocolOverviewVariant,
  ProtocolOverview | null
> = {
  default: base,
  loading: null,
  empty: EMPTY,
  'over-limit': OVER_LIMIT,
  'no-history': NO_HISTORY,
};
