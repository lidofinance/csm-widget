import { useQuery } from '@tanstack/react-query';
import { STRATEGY_CONSTANT } from 'consts';
import invariant from 'tiny-invariant';
import { Address } from 'viem';
import { useDappStatus } from '../hooks';
import { useLidoSDK } from '../web3-provider';
import { ModuleNodeOperator } from './types';

export const operatorsQueryKey = (address: Address | undefined) => [
  'node-operators',
  { address },
];

/** Placeholder is the provider's boot-time cached operator; other consumers pass none. */
export const useOperatorsQuery = (placeholderData?: ModuleNodeOperator[]) => {
  const { sm } = useLidoSDK();
  const { address } = useDappStatus();

  return useQuery({
    queryKey: operatorsQueryKey(address),
    ...STRATEGY_CONSTANT,
    queryFn: async () => {
      invariant(address);
      const refs = await sm.discovery.getNodeOperatorsByAddress(address, {
        onModuleError: (module, error) =>
          console.warn(`${module} operator discovery failed`, error),
      });
      return refs.map(({ module, operator }): ModuleNodeOperator => ({
        ...operator,
        module,
      }));
    },
    enabled: !!address,
    placeholderData,
  });
};
