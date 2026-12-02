import { Card, Grid } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import {
  ChartPlaceholder,
  LegendTable,
  LegendTableRow,
  OverviewSection,
  SectionState,
  SeeMoreButton,
} from '../components';
import { SECTION_IDS } from '../consts';
import { useOverviewInfra } from '../hooks/use-protocol-overview';
import type { InfraDistribution, InfraRow } from '../types';
import { formatInteger, formatShare } from 'utils/formatters';
import { getSeriesColor } from '../utils/series-colors';

// TODO: confirm the target with product
const INFRA_STATS_HREF = 'https://lido.fi/';

const toValues = ({ keys, stake, share }: InfraRow) => [
  formatInteger(keys),
  formatInteger(stake),
  formatShare(share),
];

// Colours follow the order of rows on screen: each site, then its providers
export const toInfraRows = (sites: InfraDistribution['sites']) => {
  const ordered = sites.flatMap((site) => [site, ...(site.providers ?? [])]);
  const colorOf = (row: InfraRow) => getSeriesColor(ordered.indexOf(row));

  return sites.map((site): LegendTableRow => ({
    key: site.type,
    name: site.name,
    color: colorOf(site),
    values: toValues(site),
    children: site.providers?.map((provider, index) => ({
      key: `${site.type}-${index}`,
      name: provider.name,
      color: colorOf(provider),
      values: toValues(provider),
    })),
  }));
};

export const InfraDistributionSection: FC = () => {
  const { data, isPending } = useOverviewInfra();

  return (
    <OverviewSection
      id={SECTION_IDS.infra}
      title="Infra Distribution"
      // TODO: the Figma copy repeats the Client Distribution text — needs the real description
      description="Shows which execution (EL) and consensus (CL) clients are used across Lido’s validators. A diverse set of clients reduces the risk of correlated failures and improves the overall network security."
      action={<SeeMoreButton href={INFRA_STATS_HREF} />}
    >
      <SectionState data={data} isPending={isPending} height={380}>
        {({ activeKeys, sites }) => (
          <Card align="stretch">
            <Grid
              columns={{ base: '280px 1fr', mdDown: 1 }}
              gap={40}
              align="center"
            >
              {/* TODO: two-ring Donut from lido-app-ui */}
              <ChartPlaceholder
                label={`${formatInteger(activeKeys)} active keys`}
                height={256}
              />
              <LegendTable
                aria-label="Infra distribution by site type"
                nameHeader="Site type"
                valueHeaders={['Keys', 'Stake, ETH', 'Share']}
                rows={toInfraRows(sites)}
              />
            </Grid>
          </Card>
        )}
      </SectionState>
    </OverviewSection>
  );
};
