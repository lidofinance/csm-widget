import { MODULE_NAME, NodeOperatorId } from '@lidofinance/lido-csm-sdk';
import {
  ModuleNodeOperator,
  useOperatorShortInfo,
  useOperatorsCount,
} from 'modules/web3';
import { useMemo } from 'react';

export type OperatorLookup =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'not-found' }
  | { status: 'found'; operator: ModuleNodeOperator };

/** Reads one operator of a module from the contracts; no wallet needed */
export const useOperatorLookup = (
  module: MODULE_NAME,
  nodeOperatorId: NodeOperatorId,
): OperatorLookup => {
  const count = useOperatorsCount(module);
  const info = useOperatorShortInfo({ module, nodeOperatorId });

  const operator = useMemo(
    () => info.data && { ...info.data, nodeOperatorId, module },
    [info.data, nodeOperatorId, module],
  );

  // The count goes first: reading a missing operator fails or returns zeros
  if (count.data !== undefined && nodeOperatorId >= count.data) {
    return { status: 'not-found' };
  }
  if (count.data !== undefined && operator) {
    return { status: 'found', operator };
  }
  if (count.isError || info.isError) {
    return {
      status: 'error',
      retry: () => {
        void count.refetch();
        void info.refetch();
      },
    };
  }
  return { status: 'loading' };
};
