import { Grid } from '@lidofinance/lido-app-ui';
import { StatCard } from 'features/dashboard/cards/stat-card';
import { FC, ReactNode } from 'react';
import styles from '../overview.module.css';
import {
  DeltaTag,
  MAP_COUNTRIES,
  orNotAvailable,
  renderValue,
  TvlChart,
  WorldMapMini,
} from '../components';
import { useOverviewKpi } from '../hooks/use-protocol-overview';
import { tvlAsOfLabel } from '../utils/tvl-as-of';
import { formatGini, formatInteger, formatShare } from 'utils/formatters';

export const KpiSection: FC = () => {
  const query = useOverviewKpi();
  const { data } = query;
  const value = (render: (kpi: NonNullable<typeof data>) => ReactNode) =>
    renderValue(query, render);

  return (
    <Grid columns={{ base: 2, mdDown: 1 }} gap={8}>
      {/* TODO: hero size — not in lido-app-ui 2.2.0 (StatItem has no hero size) */}
      <StatCard
        title="TVL, ETH"
        value={value(({ tvl }) => orNotAvailable(tvl, formatInteger))}
        description={tvlAsOfLabel(data?.tvl == null ? null : data.tvlAsOf)}
        chart={<TvlChart title="Lido TVL" />}
      />
      <Grid columns={2} gap={8}>
        <StatCard
          className={styles.fullRow}
          title="Protocol performance"
          link={
            data?.performance
              ? {
                  label: `Source: ${data.performance.sourceName}`,
                  href: data.performance.sourceHref,
                }
              : undefined
          }
          value={value(({ performance }) =>
            orNotAvailable(performance, ({ value }) => formatShare(value, 2)),
          )}
          subValue={
            data?.performance ? (
              <DeltaTag delta={data.performance.networkDelta} />
            ) : undefined
          }
        />
        <StatCard
          title="Active unique NOs"
          value={value(({ activeOperators }) => formatInteger(activeOperators))}
          subValue={
            data?.gini != null ? `GINI: ${formatGini(data.gini)}` : undefined
          }
        />
        <StatCard
          title="Countries"
          // From the drawn map, like the map itself (no per-country data in the API)
          value={formatInteger(MAP_COUNTRIES)}
          illustration={<WorldMapMini />}
        />
      </Grid>
    </Grid>
  );
};
