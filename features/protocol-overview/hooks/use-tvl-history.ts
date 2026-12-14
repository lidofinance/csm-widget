import { useQuery } from '@tanstack/react-query';
import { retrySuperappQuery } from 'modules/superapp-api';
import { useIsGatePending } from 'shared/navigate';
import { fetchTvlHistory } from '../api/fetch-tvl-history';
import type { OverviewModuleKey } from '../types';

// The API caches the series for 5 minutes; it changes at most once a day
const STALE_TIME_MS = 5 * 60 * 1000;

/**
 * The TVL series of the protocol, or of `module`. A query of its own: a
 * failed or empty series leaves the card without a chart and does not fail
 * the page.
 */
export const useTvlHistory = (module?: OverviewModuleKey) => {
  const isGatePending = useIsGatePending();
  return useQuery({
    queryKey: ['tvl-history', module ?? 'protocol'] as const,
    queryFn: () => fetchTvlHistory(module),
    staleTime: STALE_TIME_MS,
    refetchOnWindowFocus: false,
    retry: retrySuperappQuery,
    ...(isGatePending && { enabled: false }),
  });
};
