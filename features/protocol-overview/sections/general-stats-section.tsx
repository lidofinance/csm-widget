import { Grid, VisuallyHidden } from '@lidofinance/lido-app-ui';
import { StatCard } from 'features/dashboard/cards/stat-card';
import { FC, ReactNode } from 'react';
import { formatDate } from 'utils';
import { EmptyValue } from 'shared/components/empty-value';
import { ValueWithLoader } from 'shared/components/value-with-loader';
import { OverviewSection, orNotAvailable } from '../components';
import { OVERVIEW_MODULES, SECTION_IDS } from '../consts';
import { useOverviewGeneral } from '../hooks/use-protocol-overview';
import { FormatToken } from 'shared/formatters';
import { formatInteger } from 'utils/formatters';

// "≥" when 0x02 top-ups are missing from the sum (the protocol figures failed)
const CapacityEth: FC<{ eth: number; isLowerBound?: boolean }> = ({
  eth,
  isLowerBound,
}) =>
  isLowerBound ? (
    <span>
      <span aria-hidden>≥ </span>
      {formatInteger(eth)} ETH
      <VisuallyHidden> or more: 0x02 top-ups are not available</VisuallyHidden>
    </span>
  ) : (
    <>{formatInteger(eth)} ETH</>
  );

/** ETH in wei; the title carries the unit, the tooltip the full amount */
const ether = (wei: bigint) => (
  <FormatToken
    amount={wei}
    maxDecimalDigits={4}
    trimTrailingZeros
    groupThousands
  />
);

type Item = { title: string; value?: ReactNode; secondary?: ReactNode };

export const GeneralStatsSection: FC = () => {
  const { data, isPending } = useOverviewGeneral();
  const lastDeposit = data?.lastDeposit;

  const items: Item[] = [
    {
      title: 'Bond coverage, ETH',
      value: data && orNotAvailable(data.bondCoverage, formatInteger),
    },
    {
      title: 'Available capacity',
      value: data && formatInteger(data.availableCapacity.keys),
      secondary: data && <CapacityEth {...data.availableCapacity} />,
    },
    {
      title: 'Last deposit',
      value: lastDeposit ? (
        formatDate(lastDeposit.timestamp, 'd MMM')
      ) : data ? (
        <EmptyValue reason="not-applicable" label="No deposits yet" />
      ) : undefined,
      secondary: lastDeposit
        ? `${formatDate(lastDeposit.timestamp, 'h:mm a')} · ${OVERVIEW_MODULES[lastDeposit.module].shortName}`
        : undefined,
    },
    {
      title: 'Buffered ether, ETH',
      value: data && orNotAvailable(data.bufferedEther, ether),
    },
    {
      title: 'Depositable ether, ETH',
      value: data && orNotAvailable(data.depositableEther, ether),
    },
    {
      title: 'Withdrawal queue, ETH',
      value: data && orNotAvailable(data.withdrawalQueue, ether),
    },
  ];

  return (
    <OverviewSection id={SECTION_IDS.general} title="General statistics">
      <Grid columns={{ base: 3, mdDown: 2, smDown: 1 }} gap={8}>
        {items.map(({ title, value, secondary }) => (
          <StatCard
            key={title}
            title={title}
            value={
              <ValueWithLoader isLoading={isPending}>{value}</ValueWithLoader>
            }
            subValue={secondary}
          />
        ))}
      </Grid>
    </OverviewSection>
  );
};
