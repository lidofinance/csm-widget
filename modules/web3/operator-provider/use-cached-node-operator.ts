import {
  getNodeOperatorRoles,
  NodeOperatorShortInfo,
} from '@lidofinance/lido-csm-sdk';
import { useCallback, useEffect, useMemo } from 'react';
import { useDappStatus, useOperatorShortInfo } from '../hooks';
import { CachedOperatorRef, ModuleNodeOperator } from './types';

/** Boot-time placeholder list: the cached operator, once its short info confirms the wallet still has a role. */
export const useCachedNodeOperator = (
  cachedRef: CachedOperatorRef | undefined,
  setCachedRef: (ref: CachedOperatorRef | undefined) => void,
) => {
  const { address } = useDappStatus();

  const select = useCallback(
    (data: NodeOperatorShortInfo): ModuleNodeOperator | undefined => {
      if (!cachedRef || !address) return undefined;
      if (getNodeOperatorRoles(data, address).length === 0) return undefined;
      return { ...data, module: cachedRef.module };
    },
    [address, cachedRef],
  );

  const { data, isSuccess } = useOperatorShortInfo<
    ModuleNodeOperator | undefined
  >({
    nodeOperatorId: cachedRef?.id,
    select,
    module: cachedRef?.module,
  });

  // react-query runs `select` during render, so the cached ref can only be
  // evicted afterwards.
  const isStale = !!cachedRef && isSuccess && !data;
  useEffect(() => {
    if (isStale) setCachedRef(undefined);
  }, [isStale, setCachedRef]);

  return useMemo(() => (data ? [data] : undefined), [data]);
};
