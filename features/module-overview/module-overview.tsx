import { Stack } from '@lidofinance/lido-app-ui';
import { useScrollToHash } from 'features/protocol-overview/hooks/use-scroll-to-hash';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { FC } from 'react';
import { MODULE_PAGES } from './consts';
import {
  useModuleDepositQueue,
  useModuleKpi,
  useModuleOperatorTypes,
} from './hooks/use-module-overview';
import {
  HeroCard,
  ModuleDepositQueueSection,
  ModuleKpiSection,
  ModuleOperatorsSection,
  ModuleStakeSection,
  ValMartSection,
} from './sections';

// The data decides once it arrives (null = the module has no such block); the config only
// shapes the page while loading and when the data is unavailable
const isBlockVisible = (expected: boolean, data: unknown) =>
  data === undefined ? expected : data !== null;

export const ModuleOverview: FC<{ module: OverviewModuleKey }> = ({
  module,
}) => {
  const { blocks } = MODULE_PAGES[module];
  // Sections share one query, so its first result is when the page has its final layout
  const { isPending } = useModuleKpi(module);
  const operatorTypes = useModuleOperatorTypes(module);
  const depositQueue = useModuleDepositQueue(module);
  useScrollToHash(!isPending);

  return (
    <Stack direction="column" gap={52} align="stretch">
      <HeroCard module={module} />
      <ModuleKpiSection module={module} />
      <ModuleStakeSection module={module} />
      {isBlockVisible(blocks.operatorTypes, operatorTypes.data) && (
        <ModuleOperatorsSection module={module} />
      )}
      {isBlockVisible(blocks.depositQueue, depositQueue.data) && (
        <ModuleDepositQueueSection module={module} />
      )}
      {blocks.valmart && <ValMartSection />}
    </Stack>
  );
};
