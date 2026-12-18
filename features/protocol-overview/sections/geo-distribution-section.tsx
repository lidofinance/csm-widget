import { Card } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { OverviewSection, SeeMoreButton, WorldMap } from '../components';
import { SECTION_IDS } from '../consts';

// TODO: confirm the target with product
const GEO_STATS_HREF = 'https://lido.fi/';

// No per-country data in the API: the map is drawn in advance and needs no
// loading or error state
export const GeoDistributionSection: FC = () => (
  <OverviewSection
    id={SECTION_IDS.geo}
    title="Geographical Distribution"
    description="Shows where our node operators are located to illustrate the global spread of Lido’s infrastructure. A wider distribution increases resilience, reduces regional risk, and strengthens network security."
    action={<SeeMoreButton href={GEO_STATS_HREF} />}
  >
    <Card align="stretch">
      <WorldMap />
    </Card>
  </OverviewSection>
);
