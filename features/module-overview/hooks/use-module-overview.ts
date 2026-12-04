import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { STRATEGY_CONSTANT } from 'consts';
import { retrySuperappQuery } from 'modules/superapp-api';
import { useIsGatePending } from 'shared/navigate';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import {
  fetchModuleOverview,
  fetchValMartRanking,
} from '../api/fetch-module-overview';
import type { ModuleOverview, ValMartPeriod } from '../types';

export const getModuleOverviewKey = (module: OverviewModuleKey) =>
  ['module-overview', module] as const;

export const getValMartKey = (period: ValMartPeriod) =>
  ['valmart-ranking', period] as const;

const useModuleOverview = <T>(
  module: OverviewModuleKey,
  select: (data: ModuleOverview) => T,
) => {
  // Waits for the app gate; set only then, so mocks' query defaults still apply
  const isGatePending = useIsGatePending();
  return useQuery({
    queryKey: getModuleOverviewKey(module),
    queryFn: () => fetchModuleOverview(module),
    ...STRATEGY_CONSTANT,
    retry: retrySuperappQuery,
    ...(isGatePending && { enabled: false }),
    select,
  });
};

const selectNothing = () => null;
const selectKpi = (data: ModuleOverview) => data.kpi;
const selectStake = (data: ModuleOverview) => data.stake;
const selectOperatorTypes = (data: ModuleOverview) => data.operatorTypes;
const selectDepositQueue = (data: ModuleOverview) => data.depositQueue;

/** The page-level state of the one query every section reads */
export const useModuleQueryState = (module: OverviewModuleKey) =>
  useModuleOverview(module, selectNothing);

export const useModuleKpi = (module: OverviewModuleKey) =>
  useModuleOverview(module, selectKpi);
export const useModuleStake = (module: OverviewModuleKey) =>
  useModuleOverview(module, selectStake);
export const useModuleOperatorTypes = (module: OverviewModuleKey) =>
  useModuleOverview(module, selectOperatorTypes);
export const useModuleDepositQueue = (module: OverviewModuleKey) =>
  useModuleOverview(module, selectDepositQueue);

export const useValMartRanking = (period: ValMartPeriod) =>
  useQuery({
    queryKey: getValMartKey(period),
    queryFn: () => fetchValMartRanking(period),
    ...STRATEGY_CONSTANT,
    // Keep the table on screen while another period loads
    placeholderData: keepPreviousData,
  });
