import {
  Button,
  Card,
  Grid,
  Stack,
  StatItem,
  TextLink,
  Typography,
} from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { NO_BOND } from 'modules/superapp-api';
import { EmptyValue } from 'shared/components/empty-value';
import { CapacityBreakdown, orNotAvailable } from '../components';
import { getModulePath, OVERVIEW_MODULES } from '../consts';
import styles from '../overview.module.css';
import type { ModuleStats } from '../types';
import { formatInteger, formatShare } from 'utils/formatters';

type ModuleStatCardProps = {
  stats: ModuleStats;
  /** Protocol total stake; null when not available yet */
  totalStake: number | null;
};

export const ModuleStatCard: FC<ModuleStatCardProps> = ({
  stats,
  totalStake,
}) => {
  const meta = OVERVIEW_MODULES[stats.module];

  return (
    <Card align="stretch" data-testid={`overviewModule-${stats.module}`}>
      <Stack direction="column" gap={24} align="stretch">
        <Stack direction="row" align="center" justify="between" gap={16}>
          <Stack direction="row" align="center" gap={12}>
            <img
              className={styles.moduleIcon}
              src={meta.illustration.src}
              alt=""
            />
            <Typography variant="h3" as="h3">
              <TextLink
                size="inherit"
                className={styles.moduleLink}
                href={getModulePath(stats.module)}
              >
                {meta.title}
              </TextLink>
            </Typography>
          </Stack>
          <Button href={meta.learnMoreHref} variant="outline" size="small">
            Learn More
          </Button>
        </Stack>

        <Grid columns={{ base: 4, smDown: 2 }} gap={8}>
          <StatItem
            size="small"
            label="Operators"
            value={formatInteger(stats.operators)}
          />
          <StatItem
            size="small"
            label="Active Keys"
            value={formatInteger(stats.activeKeys)}
          />
          <StatItem
            size="small"
            label="Bond coverage, ETH"
            value={orNotAvailable(stats.bondCoverage, (bond) =>
              bond === NO_BOND ? (
                <EmptyValue
                  reason="not-applicable"
                  label="No bond in this module"
                />
              ) : (
                formatInteger(bond)
              ),
            )}
          />
          <StatItem
            size="small"
            label="Performance"
            value={orNotAvailable(stats.performance, (value) =>
              formatShare(value, 2),
            )}
          />
        </Grid>

        <CapacityBreakdown
          label={`${meta.title} stake and capacity`}
          totalStake={totalStake}
          activeStake={stats.activeStake}
          availableCapacity={stats.availableCapacity}
          stakeShareLimit={stats.stakeShareLimit}
          showUpToLimit
        />
      </Stack>
    </Card>
  );
};
