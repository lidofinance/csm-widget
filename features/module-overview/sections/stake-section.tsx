import {
  Card,
  DataListRow,
  Description,
  Grid,
  Stack,
  TextLink,
  Typography,
} from '@lidofinance/lido-app-ui';
import { StatCard } from 'features/dashboard/cards/stat-card';
import {
  CapacityBreakdown,
  ChartPlaceholder,
  ComingSoon,
  OverviewSection,
  SectionState,
  orNotAvailable,
  renderValue,
} from 'features/protocol-overview/components';
import { OVERVIEW_MODULES } from 'features/protocol-overview/consts';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { FC, ReactNode } from 'react';
import { formatDate } from 'utils';
import {
  formatInteger,
  formatSignedInteger,
  getDeltaTone,
} from 'utils/formatters';
import { EmptyValue } from 'shared/components/empty-value';
import { MODULE_PAGES, MODULE_SECTION_IDS } from '../consts';
import { useModuleStake } from '../hooks/use-module-overview';
import styles from '../module-overview.module.css';
import {
  QUEUE_EMPTY,
  QUEUE_UNAVAILABLE,
  type ModuleStake,
  type NextOperator,
} from '../types';

type Props = { module: OverviewModuleKey };

const KeysDelta: FC<{ delta: number }> = ({ delta }) => {
  const label = formatSignedInteger(delta);
  return (
    <Typography as="span" variant="description" color={getDeltaTone(label)}>
      {label}
    </Typography>
  );
};

const getNextOperatorLabel = (
  module: OverviewModuleKey,
  operator: NextOperator,
) => operator.name ?? `${MODULE_PAGES[module].operatorIdPrefix}#${operator.id}`;

const renderNextOperator = (
  module: OverviewModuleKey,
  nextOperator: ModuleStake['nextOperator'],
): ReactNode => {
  if (nextOperator === QUEUE_EMPTY) {
    return (
      <EmptyValue
        reason="not-applicable"
        label="None, the deposit queue is empty"
      />
    );
  }
  if (nextOperator === QUEUE_UNAVAILABLE) {
    return <EmptyValue reason="unavailable" />;
  }
  return orNotAvailable(nextOperator, (operator) =>
    getNextOperatorLabel(module, operator),
  );
};

const SummaryCards: FC<Props> = ({ module }) => {
  const query = useModuleStake(module);
  const { data } = query;
  const value = (render: (stake: ModuleStake) => ReactNode) =>
    renderValue(query, render);

  return (
    <Grid columns={{ base: 3, mdDown: 1 }} gap={8}>
      <StatCard
        title="Active keys"
        value={value(({ activeKeys }) => formatInteger(activeKeys))}
        subValue={
          data?.activeKeysDelta != null ? (
            <KeysDelta delta={data.activeKeysDelta} />
          ) : undefined
        }
      />
      <StatCard
        title="Last deposit"
        value={value(({ lastDepositAt }) =>
          lastDepositAt === null ? (
            <EmptyValue reason="not-applicable" label="No deposits yet" />
          ) : (
            formatDate(lastDepositAt, 'd MMM')
          ),
        )}
        subValue={
          data?.lastDepositAt != null
            ? formatDate(data.lastDepositAt, 'h:mm:ss a')
            : undefined
        }
      />
      <StatCard
        title="Next operator to receive deposits"
        value={value(({ nextOperator }) =>
          renderNextOperator(module, nextOperator),
        )}
      />
    </Grid>
  );
};

const ActiveStakeCard: FC<{ stake: ModuleStake }> = ({ stake }) => (
  <Card align="stretch">
    <Stack direction="column" gap={16} align="stretch">
      <div className={styles.cardHeader}>
        <Typography variant="body">Active Stake</Typography>
        {stake.activeStakeSource && (
          <Description>
            Source:{' '}
            <TextLink size="inherit" href={stake.activeStakeSource.href}>
              {stake.activeStakeSource.name}
            </TextLink>
          </Description>
        )}
      </div>
      {/* No history source yet: the API serves only the current stake */}
      {stake.activeStakeSource === null ? (
        <ComingSoon height={200} />
      ) : (
        // TODO: AreaChart from lido-app-ui
        <ChartPlaceholder label="Active stake history" height={200} />
      )}
    </Stack>
  </Card>
);

const TotalStakeCard: FC<{ module: OverviewModuleKey; stake: ModuleStake }> = ({
  module,
  stake,
}) => (
  <Card align="stretch">
    <Stack direction="column" gap={16} align="stretch">
      <Typography variant="body">Total stake</Typography>
      <CapacityBreakdown
        label={`${OVERVIEW_MODULES[module].title} stake and capacity`}
        totalStake={stake.protocolStake}
        activeStake={stake.activeStake}
        availableCapacity={stake.availableCapacity}
        stakeShareLimit={stake.stakeShareLimit}
        extraRows={
          <>
            {MODULE_PAGES[module].blocks.topUps && (
              <DataListRow
                label="Available top-up capacity, ETH"
                value={orNotAvailable(stake.topUpCapacity, formatInteger)}
              />
            )}
            {stake.depositableKeys && (
              <DataListRow
                label="Depositable keys capacity, ETH"
                value={
                  <span>
                    <Typography as="span" variant="body" color="tertiary">
                      {formatInteger(stake.depositableKeys.keys)} keys
                    </Typography>{' '}
                    {formatInteger(stake.depositableKeys.eth)}
                  </span>
                }
              />
            )}
          </>
        }
      />
    </Stack>
  </Card>
);

export const ModuleStakeSection: FC<Props> = ({ module }) => {
  const { data, isPending } = useModuleStake(module);

  return (
    <OverviewSection id={MODULE_SECTION_IDS.stake} title="Stake">
      <SummaryCards module={module} />
      <SectionState data={data} isPending={isPending} height={280}>
        {(stake) => (
          <Grid columns={{ base: 2, mdDown: 1 }} gap={8}>
            <ActiveStakeCard stake={stake} />
            <TotalStakeCard module={module} stake={stake} />
          </Grid>
        )}
      </SectionState>
    </OverviewSection>
  );
};
