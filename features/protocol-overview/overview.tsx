import { Stack } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { useOverviewKpi } from './hooks/use-protocol-overview';
import { useScrollToHash } from './hooks/use-scroll-to-hash';
import {
  ClientDistributionSection,
  GeneralStatsSection,
  GeoDistributionSection,
  InfraDistributionSection,
  KpiSection,
  ModulesSection,
  QueuesSection,
  RecognitionCard,
  StakeDistributionSection,
} from './sections';

export const ProtocolOverview: FC = () => {
  // All sections read one query, so its first result is when the page has its final layout
  const { isPending } = useOverviewKpi();
  useScrollToHash(!isPending);

  return (
    <Stack direction="column" gap={52} align="stretch">
      <Stack direction="column" gap={8} align="stretch">
        <KpiSection />
        <RecognitionCard />
      </Stack>
      <GeneralStatsSection />
      <StakeDistributionSection />
      <ModulesSection />
      <QueuesSection />
      <ClientDistributionSection />
      <GeoDistributionSection />
      <InfraDistributionSection />
    </Stack>
  );
};
