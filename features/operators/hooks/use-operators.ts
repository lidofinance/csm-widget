import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { STRATEGY_CONSTANT } from 'consts';
import { retrySuperappQuery } from 'modules/superapp-api';
import { useOperatorsSource } from '../operators-source';
import type { OperatorsQuery } from '../types';

export const getOperatorsKey = (query: OperatorsQuery) =>
  ['operators', query] as const;

export const useOperators = (query: OperatorsQuery) => {
  const source = useOperatorsSource();
  return useQuery({
    queryKey: getOperatorsKey(query),
    queryFn: () => source(query),
    ...STRATEGY_CONSTANT,
    retry: retrySuperappQuery,
    // Keep the rows on screen while the next page, sort or filter loads
    placeholderData: keepPreviousData,
  });
};
