import { useQuery } from '@tanstack/react-query';
import { STRATEGY_CONSTANT } from 'consts';
import { retrySuperappQuery } from 'modules/superapp-api';
import { useIsGatePending } from 'shared/navigate';
import { fetchProtocolOverview } from '../api/fetch-protocol-overview';
import type { ProtocolOverview } from '../types';

export const KEY_PROTOCOL_OVERVIEW = ['protocol-overview'] as const;

const useProtocolOverview = <T>(select: (data: ProtocolOverview) => T) => {
  // Waits for the app gate; set only then, so mocks' query defaults still apply
  const isGatePending = useIsGatePending();
  return useQuery({
    queryKey: KEY_PROTOCOL_OVERVIEW,
    queryFn: fetchProtocolOverview,
    ...STRATEGY_CONSTANT,
    retry: retrySuperappQuery,
    ...(isGatePending && { enabled: false }),
    select,
  });
};

const selectNothing = () => null;
const selectKpi = (data: ProtocolOverview) => data.kpi;
const selectGeneral = (data: ProtocolOverview) => data.general;
const selectStake = (data: ProtocolOverview) => data.stake;
// Cards need the protocol total for limits — read both from one snapshot
const selectModules = (data: ProtocolOverview) => ({
  modules: data.modules,
  totalStake: data.stake?.protocolStake ?? null,
});
const selectQueues = (data: ProtocolOverview) => data.queues;
const selectClients = (data: ProtocolOverview) => data.clients;
const selectGeo = (data: ProtocolOverview) => data.geo;
const selectInfra = (data: ProtocolOverview) => data.infra;

/** The page-level state of the one query every section reads */
export const useOverviewQueryState = () => useProtocolOverview(selectNothing);

export const useOverviewKpi = () => useProtocolOverview(selectKpi);
export const useOverviewGeneral = () => useProtocolOverview(selectGeneral);
export const useOverviewStake = () => useProtocolOverview(selectStake);
export const useOverviewModules = () => useProtocolOverview(selectModules);
export const useOverviewQueues = () => useProtocolOverview(selectQueues);
export const useOverviewClients = () => useProtocolOverview(selectClients);
export const useOverviewGeo = () => useProtocolOverview(selectGeo);
export const useOverviewInfra = () => useProtocolOverview(selectInfra);
