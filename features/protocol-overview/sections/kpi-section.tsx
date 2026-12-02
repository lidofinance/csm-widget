import { Grid, StatCard } from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import { DeltaTag, renderValue } from '../components';
import { useOverviewKpi } from '../hooks/use-protocol-overview';
import { formatGini, formatInteger, formatShare } from 'utils/formatters';

export const KpiSection: FC = () => {
  const query = useOverviewKpi();
  const { data } = query;
  const value = (render: (kpi: NonNullable<typeof data>) => ReactNode) =>
    renderValue(query, render);

  return (
    <Grid columns={{ base: 2, mdDown: 1 }} gap={8}>
      {/* TODO: TVL sparkline — AreaChart variant="sparkline" from lido-app-ui */}
      <StatCard
        size="hero"
        title="TVL, ETH"
        value={value(({ tvl }) => formatInteger(tvl))}
      />
      <Grid columns={2} gap={8}>
        <StatCard
          style={{ gridColumn: '1 / -1' }}
          title="Protocol performance"
          link={
            data
              ? {
                  label: `Source: ${data.performance.sourceName}`,
                  href: data.performance.sourceHref,
                }
              : undefined
          }
          value={value(({ performance }) => formatShare(performance.value, 2))}
          tag={
            data ? (
              <DeltaTag delta={data.performance.networkDelta} />
            ) : undefined
          }
        />
        <StatCard
          title="Active unique NOs"
          value={value(({ activeOperators }) => formatInteger(activeOperators))}
          secondary={
            data?.gini != null ? `GINI: ${formatGini(data.gini)}` : undefined
          }
        />
        {/* TODO: mini world map — WorldMap from lido-app-ui */}
        <StatCard
          title="Countries"
          value={value(({ countries }) => formatInteger(countries))}
        />
      </Grid>
    </Grid>
  );
};
