import {
  Banner,
  Card,
  IconArrowRight,
  IconButton,
  Grid,
  Stack,
  StatItem,
} from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import { ChartPlaceholder, OverviewSection } from '../components';
import { SECTION_IDS } from '../consts';
import { useOverviewQueues } from '../hooks/use-protocol-overview';
import { EmptyValue } from 'shared/components/empty-value';
import { ValueWithLoader } from 'shared/components/value-with-loader';
import { formatDuration } from 'utils/formatters';

// TODO: confirm targets with product — design has no link targets for these rows
const STAKE_HREF = 'https://stake.lido.fi/';
const WITHDRAW_HREF = 'https://stake.lido.fi/withdrawals/request';

type QueueCardProps = {
  label: string;
  value?: ReactNode;
  isPending: boolean;
  chartLabel: string;
  ctaTitle: string;
  ctaText: string;
  ctaHref: string;
};

const QueueCard: FC<QueueCardProps> = ({
  label,
  value,
  isPending,
  chartLabel,
  ctaTitle,
  ctaText,
  ctaHref,
}) => (
  <Card align="stretch">
    <Stack direction="column" gap={24} align="stretch">
      <StatItem
        align="left"
        label={label}
        value={<ValueWithLoader isLoading={isPending}>{value}</ValueWithLoader>}
      />
      {/* TODO: AreaChart from lido-app-ui */}
      <ChartPlaceholder label={chartLabel} height={200} />
      <Banner
        title={ctaTitle}
        description={ctaText}
        action={
          <IconButton
            variant="ghost"
            href={ctaHref}
            icon={<IconArrowRight />}
            aria-label={ctaTitle}
          />
        }
      />
    </Stack>
  </Card>
);

export const QueuesSection: FC = () => {
  const { data, isPending } = useOverviewQueues();

  return (
    <OverviewSection id={SECTION_IDS.queues} title="Withdrawals/Deposits">
      <Grid columns={{ base: 2, mdDown: 1 }} gap={8}>
        <QueueCard
          label="Entry queue size"
          value={
            data === null ? (
              <EmptyValue reason="not-available-yet" />
            ) : (
              data && formatDuration(data.entryQueueDays, 'day')
            )
          }
          isPending={isPending}
          chartLabel="Entry queue size history"
          ctaTitle="Start earning immediately with Lido"
          ctaText="Earn staking rewards without waiting for validator activation"
          ctaHref={STAKE_HREF}
        />
        <QueueCard
          label="Withdrawal time"
          value={
            data === null ? (
              <EmptyValue reason="not-available-yet" />
            ) : (
              data && formatDuration(data.withdrawalHours, 'hour')
            )
          }
          isPending={isPending}
          chartLabel="Withdrawal time history"
          ctaTitle="Skip the withdrawal queue with Lido"
          ctaText="Swap stETH for ETH without waiting for withdrawal"
          ctaHref={WITHDRAW_HREF}
        />
      </Grid>
    </OverviewSection>
  );
};
