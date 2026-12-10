import { Stack } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { LiveStatus } from 'shared/components/live-status';
import { SuperappErrorBanner } from './components';
import { useOverviewQueryState } from './hooks/use-protocol-overview';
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
  const { isPending, error, dataUpdatedAt, isRefetching, refetch } =
    useOverviewQueryState();
  useScrollToHash(!isPending);

  return (
    <Stack direction="column" gap={52} align="stretch" aria-busy={isPending}>
      <LiveStatus message={isPending ? 'Loading overview data' : ''} />
      <SuperappErrorBanner
        error={error}
        hasData={dataUpdatedAt > 0}
        isRetrying={isRefetching}
        onRetry={refetch}
      />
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
