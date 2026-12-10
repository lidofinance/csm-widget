import { Stack } from '@lidofinance/lido-app-ui';
import { useScrollToHash } from 'features/protocol-overview/hooks/use-scroll-to-hash';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { FC } from 'react';
import { LiveStatus } from 'shared/components/live-status';
import { SuperappErrorBanner } from 'features/protocol-overview/components';
import { MODULE_PAGES } from './consts';
import { useModuleQueryState } from './hooks/use-module-overview';
import {
  HeroCard,
  ModuleDepositQueueSection,
  ModuleKpiSection,
  ModuleOperatorsSection,
  ModuleStakeSection,
  ValMartSection,
} from './sections';

export const ModuleOverview: FC<{ module: OverviewModuleKey }> = ({
  module,
}) => {
  const { blocks } = MODULE_PAGES[module];
  // Sections share one query, so its first result is when the page has its final layout
  const { isPending, error, dataUpdatedAt, isRefetching, refetch } =
    useModuleQueryState(module);
  useScrollToHash(!isPending);

  // Blocks follow the page config, so nothing appears or disappears as data loads
  return (
    <Stack direction="column" gap={52} align="stretch" aria-busy={isPending}>
      <LiveStatus message={isPending ? 'Loading module data' : ''} />
      <HeroCard module={module} />
      <SuperappErrorBanner
        error={error}
        hasData={dataUpdatedAt > 0}
        isRetrying={isRefetching}
        onRetry={refetch}
      />
      <ModuleKpiSection module={module} />
      <ModuleStakeSection module={module} />
      {blocks.operatorTypes && <ModuleOperatorsSection module={module} />}
      {blocks.depositQueue && <ModuleDepositQueueSection module={module} />}
      {blocks.valmart && <ValMartSection />}
    </Stack>
  );
};
