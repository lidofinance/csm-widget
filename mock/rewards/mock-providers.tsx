import { MockNodeOperator } from '../shared/mock-node-operator';
import { FC, PropsWithChildren } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMockRewardsHistory, type MockScenarioData } from './mock-data';
import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { STRATEGY_IMMUTABLE } from 'consts';
import { KEY_OPERATOR_REWARDS_HISTORY, ModuleNodeOperator } from 'modules/web3';
import { hashKey } from 'utils';

export const MockRewardsHistoryProvider: FC<
  PropsWithChildren<{ scenario: MockScenarioData; module?: MODULE_NAME }>
> = ({ children, scenario, module = MODULE_NAME.CSM }) => {
  const mockRewardsHistory = createMockRewardsHistory(scenario.rewardsHistory);

  // Create a unique QueryClient for this scenario to avoid cache conflicts
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        queryKeyHashFn: hashKey,
        retry: false,
        ...STRATEGY_IMMUTABLE,
      },
    },
  });

  // Pre-populate the query cache with mock data
  queryClient.setQueryData(
    [
      ...KEY_OPERATOR_REWARDS_HISTORY,
      { nodeOperatorId: BigInt(scenario.nodeOperatorId), module },
    ],
    mockRewardsHistory,
  );

  const mockNodeOperator = {
    nodeOperatorId: BigInt(scenario.nodeOperatorId),
    module,
  } as ModuleNodeOperator;

  return (
    <QueryClientProvider client={queryClient}>
      <MockNodeOperator nodeOperator={mockNodeOperator}>
        {children}
      </MockNodeOperator>
    </QueryClientProvider>
  );
};
