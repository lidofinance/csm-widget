import { Grid } from '@lidofinance/lido-app-ui';
import { StatCard } from 'features/dashboard/cards/stat-card';
import {
  DeltaTag,
  orNotAvailable,
  renderValue,
  TvlChart,
} from 'features/protocol-overview/components';
import { OVERVIEW_MODULES } from 'features/protocol-overview/consts';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { tvlAsOfLabel } from 'features/protocol-overview/utils/tvl-as-of';
import { formatGini, formatInteger, formatShare } from 'utils/formatters';
import { FC, ReactNode } from 'react';
import styles from '../module-overview.module.css';
import { useModuleKpi } from '../hooks/use-module-overview';
import type { ModuleKpi } from '../types';

export const ModuleKpiSection: FC<{ module: OverviewModuleKey }> = ({
  module,
}) => {
  const query = useModuleKpi(module);
  const { data } = query;
  const value = (render: (kpi: ModuleKpi) => ReactNode) =>
    renderValue(query, render);
  const performance = data?.performance;

  return (
    <Grid columns={{ base: 2, mdDown: 1 }} gap={8}>
      {/* TODO: hero size — not in lido-app-ui 2.2.0 (StatItem has no hero size) */}
      <StatCard
        title="Module TVL, ETH"
        value={value(({ tvl }) => orNotAvailable(tvl, formatInteger))}
        description={tvlAsOfLabel(data?.tvl == null ? null : data.tvlAsOf)}
        chart={
          <TvlChart
            title={`${OVERVIEW_MODULES[module].fullName} TVL`}
            module={module}
          />
        }
      />
      <Grid columns={2} gap={8}>
        <StatCard
          className={styles.fullRow}
          title="Module performance"
          link={
            performance
              ? {
                  label: `Source: ${performance.source.name}`,
                  href: performance.source.href,
                }
              : undefined
          }
          value={value((kpi) =>
            orNotAvailable(kpi.performance, ({ value }) =>
              formatShare(value, 2),
            ),
          )}
          subValue={
            performance ? (
              <DeltaTag delta={performance.networkDelta} />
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
          title="Effective DAO fee"
          value={value(({ daoFee }) =>
            orNotAvailable(daoFee, (fee) => formatShare(fee)),
          )}
        />
      </Grid>
    </Grid>
  );
};
