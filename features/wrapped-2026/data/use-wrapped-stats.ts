import { useQuery } from '@tanstack/react-query';
import { API_ROUTES } from 'consts/api';
import { STRATEGY_IMMUTABLE } from 'consts/react-query-strategies';
import { getApiUrl } from 'utils/get-api-url';
import { standardFetcher } from 'utils/standard-fetcher';
import type { WrappedApiResponse, WrappedModule } from './types';

export const useWrappedStats = (module?: WrappedModule, id?: string) =>
  useQuery({
    queryKey: ['wrapped-2026', module, id],
    queryFn: () =>
      standardFetcher<WrappedApiResponse>(
        getApiUrl(API_ROUTES.WRAPPED, { module: module ?? '', id: id ?? '' }),
      ),
    enabled: !!module && id !== undefined,
    ...STRATEGY_IMMUTABLE,
  });
