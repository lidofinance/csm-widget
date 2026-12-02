import { Grid, StatCard } from '@lidofinance/lido-app-ui';
import { DeltaTag, renderValue } from 'features/protocol-overview/components';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import {
  formatGini,
  formatInteger,
  formatShare,
  NO_VALUE,
} from 'utils/formatters';
import { FC, ReactNode } from 'react';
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
      {/* TODO: TVL sparkline — AreaChart variant="sparkline" from lido-app-ui */}
      <StatCard
        size="hero"
        title="Module TVL, ETH"
        value={value(({ tvl }) => formatInteger(tvl))}
      />
      <Grid columns={2} gap={8}>
        <StatCard
          style={{ gridColumn: '1 / -1' }}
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
            kpi.performance ? formatShare(kpi.performance.value, 2) : NO_VALUE,
          )}
          tag={
            performance ? (
              <DeltaTag delta={performance.networkDelta} />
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
        <StatCard
          title="Effective DAO fee"
          value={value(({ daoFee }) =>
            daoFee === null ? NO_VALUE : formatShare(daoFee),
          )}
        />
      </Grid>
    </Grid>
  );
};
