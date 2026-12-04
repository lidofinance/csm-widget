import { getModuleOverviewStub } from 'features/module-overview/api/stub';
import { getValMartStub } from 'features/module-overview/api/valmart-stub';
import {
  VALMART_PERIODS,
  type ModuleOverview,
  type ValMartPeriod,
  type ValMartRanking,
} from 'features/module-overview/types';
import { isOverviewModuleKey } from 'features/protocol-overview/api/normalize-overview';
import type { OverviewModuleKey } from 'features/protocol-overview/types';

export type ModuleOverviewVariant =
  'default' | 'loading' | 'empty' | 'over-limit' | 'no-history';

export const MODULE_OVERVIEW_VARIANTS: ModuleOverviewVariant[] = [
  'default',
  'loading',
  'empty',
  'over-limit',
  'no-history',
];

export const parseModuleOverviewVariant = (
  value: unknown,
): ModuleOverviewVariant =>
  MODULE_OVERVIEW_VARIANTS.find((variant) => variant === value) ?? 'default';

export const parseModule = (value: unknown): OverviewModuleKey =>
  isOverviewModuleKey(value) ? value : 'csm';

type Override = (data: ModuleOverview) => ModuleOverview;

const withoutHistory: Override = (data) => ({
  ...data,
  kpi: { ...data.kpi, tvlHistory: [] },
  stake: { ...data.stake, activeStakeHistory: [] },
  depositQueue: data.depositQueue && { ...data.depositQueue, history: [] },
});

const OVERRIDES: Record<Exclude<ModuleOverviewVariant, 'loading'>, Override> = {
  default: (data) => data,
  empty: (data) => ({
    ...withoutHistory(data),
    kpi: {
      ...data.kpi,
      tvl: 0,
      tvlHistory: [],
      performance: null,
      activeOperators: 0,
      gini: null,
      daoFee: null,
    },
    stake: {
      ...data.stake,
      activeKeys: 0,
      activeKeysDelta: null,
      lastDepositAt: null,
      nextOperator: null,
      activeStakeHistory: [],
      activeStake: 0,
      availableCapacity: 0,
      topUpCapacity: data.stake.topUpCapacity === null ? null : 0,
      depositableKeys: data.stake.depositableKeys && { keys: 0, eth: 0 },
    },
    operatorTypes: data.operatorTypes && { activeOperators: 0, types: [] },
    depositQueue: data.depositQueue && { keys: 0, eth: 0, history: [] },
  }),
  // The module sits over its stake share limit; unlimited modules stay as they are
  'over-limit': (data) =>
    data.stake.stakeShareLimit === null || data.stake.protocolStake === null
      ? data
      : {
          ...data,
          stake: {
            ...data.stake,
            activeStake:
              data.stake.protocolStake * (data.stake.stakeShareLimit + 0.02),
            availableCapacity: data.stake.protocolStake * 0.05,
          },
        },
  'no-history': withoutHistory,
};

/** `null` keeps the queries pending */
export const getModuleVariant = (
  module: OverviewModuleKey,
  variant: ModuleOverviewVariant,
): ModuleOverview | null =>
  variant === 'loading'
    ? null
    : OVERRIDES[variant](getModuleOverviewStub(module));

export const getValMartVariant = (
  period: ValMartPeriod,
  variant: ModuleOverviewVariant,
): ValMartRanking | null => {
  if (variant === 'loading') return null;
  if (variant === 'empty') return { period, rows: [] };
  return getValMartStub(period);
};

export { VALMART_PERIODS };
