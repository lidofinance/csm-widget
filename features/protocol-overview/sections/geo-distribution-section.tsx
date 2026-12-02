import { Card } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import {
  ChartPlaceholder,
  OverviewSection,
  SectionState,
  SeeMoreButton,
} from '../components';
import { SECTION_IDS } from '../consts';
import { useOverviewGeo } from '../hooks/use-protocol-overview';

// TODO: confirm the target with product
const GEO_STATS_HREF = 'https://lido.fi/';

export const GeoDistributionSection: FC = () => {
  const { data, isPending } = useOverviewGeo();

  return (
    <OverviewSection
      id={SECTION_IDS.geo}
      title="Geographical Distribution"
      description="Shows where our node operators are located to illustrate the global spread of Lido’s infrastructure. A wider distribution increases resilience, reduces regional risk, and strengthens network security."
      action={<SeeMoreButton href={GEO_STATS_HREF} />}
    >
      <SectionState data={data} isPending={isPending} height={480}>
        {() => (
          <Card align="stretch">
            {/* TODO: WorldMap from lido-app-ui, buckets 1–5 … 31+ */}
            <ChartPlaceholder
              label="World map of node operators by country"
              height={480}
            />
          </Card>
        )}
      </SectionState>
    </OverviewSection>
  );
};
