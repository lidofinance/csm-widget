import { useNodeOperator } from 'modules/web3';
import { FC } from 'react';
import { Layout } from 'shared/layout';
import type { WrappedModule } from './data/types';
import { useWrappedStats } from './data/use-wrapped-stats';
import { WrappedStory } from './story/wrapped-story';

export const Wrapped2026Page: FC = () => {
  const { nodeOperator, activeModule } = useNodeOperator<true>();
  const wrappedModule = activeModule as WrappedModule;
  const id = nodeOperator.nodeOperatorId.toString();
  const { data, isPending, refetch } = useWrappedStats(wrappedModule, id);

  return (
    <Layout pageName="Wrapped 2026" hideAlerts>
      <WrappedStory
        key={`${wrappedModule}-${id}`}
        module={wrappedModule}
        id={id}
        data={data}
        isLoading={isPending}
        onRetry={() => void refetch()}
      />
    </Layout>
  );
};
