import { useMemo } from 'react';
import { QUERY_REFERRER, useReferrer } from 'shared/hooks/use-referrer';

const EMPTY: Record<string, string> = {};

export const useForwardedQuery = (): Record<string, string> => {
  const ref = useReferrer();
  return useMemo(() => (ref ? { [QUERY_REFERRER]: ref } : EMPTY), [ref]);
};
