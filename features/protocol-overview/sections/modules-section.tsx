import { Grid } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { OverviewSection, SectionState } from '../components';
import { SECTION_IDS } from '../consts';
import { useOverviewModules } from '../hooks/use-protocol-overview';
import { ModuleStatCard } from './module-stat-card';

export const ModulesSection: FC = () => {
  const { data, isPending } = useOverviewModules();

  return (
    <OverviewSection id={SECTION_IDS.modules} title="Modules statistics">
      <SectionState data={data} isPending={isPending} height={340}>
        {({ modules, totalStake }) => (
          <Grid columns={{ base: 2, mdDown: 1 }} gap={8} align="start">
            {modules.map((stats) => (
              <ModuleStatCard
                key={stats.module}
                stats={stats}
                totalStake={totalStake}
              />
            ))}
          </Grid>
        )}
      </SectionState>
    </OverviewSection>
  );
};
