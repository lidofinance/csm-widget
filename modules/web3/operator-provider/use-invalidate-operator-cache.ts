import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import {
  matchesInvalidationScope,
  type InvalidationScope,
} from './match-invalidation-scope';

export const useInvalidateOperatorCache = () => {
  const queryClient = useQueryClient();

  // cancelRefetch: false keeps fetches the new keys already started on mount
  return useCallback(
    (scope: InvalidationScope = 'operatorAndAddress') => {
      void queryClient.invalidateQueries(
        {
          predicate: (query) => matchesInvalidationScope(query.queryKey, scope),
          refetchType: 'active',
        },
        { cancelRefetch: false },
      );
    },
    [queryClient],
  );
};
