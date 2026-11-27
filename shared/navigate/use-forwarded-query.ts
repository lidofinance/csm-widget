import { useMemo } from 'react';
import { useReferrer } from 'shared/hooks/use-referrer';

const EMPTY: Record<string, string> = {};

export const useForwardedQuery = (): Record<string, string> => {
  const ref = useReferrer();
  return useMemo(() => (ref ? { ref } : EMPTY), [ref]);
};
