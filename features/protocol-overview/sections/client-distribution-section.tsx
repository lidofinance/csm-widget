import { Card, Grid, Stack, Typography } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import {
  ChartPlaceholder,
  LegendTable,
  OverviewSection,
  SectionState,
  SeeMoreButton,
} from '../components';
import { SECTION_IDS } from '../consts';
import { useOverviewClients } from '../hooks/use-protocol-overview';
import type { DistributionItem } from '../types';
import { formatInteger, formatShare } from 'utils/formatters';
import { getSeriesColor } from '../utils/series-colors';

// TODO: confirm the target with product
const CLIENTS_STATS_HREF = 'https://clientdiversity.org/';

type ClientCardProps = {
  title: string;
  centerLabel: string;
  validators: number;
  clients: DistributionItem[];
};

const ClientCard: FC<ClientCardProps> = ({
  title,
  centerLabel,
  validators,
  clients,
}) => (
  <Card align="stretch">
    <Stack direction="column" gap={24} align="stretch">
      <Typography variant="body" weight="bold" as="h3">
        {title}
      </Typography>
      {/* TODO: Donut from lido-app-ui */}
      <ChartPlaceholder
        label={`${formatInteger(validators)} ${centerLabel}`}
        height={256}
      />
      <LegendTable
        aria-label={title}
        nameHeader="Client"
        valueHeaders={['Share']}
        rows={clients.map(({ name, share }, index) => ({
          key: `${index}-${name}`,
          name,
          color: getSeriesColor(index),
          values: [formatShare(share, 2)],
        }))}
      />
    </Stack>
  </Card>
);

export const ClientDistributionSection: FC = () => {
  const { data, isPending } = useOverviewClients();

  return (
    <OverviewSection
      id={SECTION_IDS.clients}
      title="Client Distribution"
      description="Shows which execution (EL) and consensus (CL) clients are used across Lido’s validators. A diverse set of clients reduces the risk of correlated failures and improves the overall network security."
      action={<SeeMoreButton href={CLIENTS_STATS_HREF} />}
    >
      <SectionState data={data} isPending={isPending} height={600}>
        {({ execution, consensus }) => (
          <Grid columns={{ base: 2, mdDown: 1 }} gap={8} align="start">
            <ClientCard
              title="Execution Client Distribution"
              centerLabel="EL validators"
              validators={execution.validators}
              clients={execution.clients}
            />
            <ClientCard
              title="Consensus Client Distribution"
              centerLabel="CL validators"
              validators={consensus.validators}
              clients={consensus.clients}
            />
          </Grid>
        )}
      </SectionState>
    </OverviewSection>
  );
};
