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
import { CapacityBreakdown } from '../components';
import { getModulePath, OVERVIEW_MODULES } from '../consts';
import styles from '../overview.module.css';
import type { ModuleStats } from '../types';
import { formatInteger, formatShare, NO_VALUE } from 'utils/formatters';

type ModuleStatCardProps = {
  stats: ModuleStats;
  totalStake: number;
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
            value={
              stats.bondCoverage === null
                ? NO_VALUE
                : formatInteger(stats.bondCoverage)
            }
          />
          <StatItem
            size="small"
            label="Performance"
            value={
              stats.performance === null
                ? NO_VALUE
                : formatShare(stats.performance, 2)
            }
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
