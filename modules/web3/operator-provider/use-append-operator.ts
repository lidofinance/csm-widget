import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useDappStatus } from '../hooks';
import { appendModuleOperator } from './merge-operators';
import { ModuleNodeOperator } from './types';
import { operatorsQueryKey } from './use-operators-query';

export const useAppendOperator = () => {
  const queryClient = useQueryClient();
  const { address } = useDappStatus();

  return useCallback(
    (value: ModuleNodeOperator) => {
      queryClient.setQueryData<ModuleNodeOperator[]>(
        operatorsQueryKey(address),
        (prev = []) => appendModuleOperator(prev, value),
      );
    },
    [queryClient, address],
  );
};
