import { Grid } from '@lidofinance/lido-app-ui';
import { StatCard } from 'features/dashboard/cards/stat-card';
import { FC, ReactNode } from 'react';
import { formatDate } from 'utils';
import { OverviewSection, orNotAvailable, ValueSkeleton } from '../components';
import { OVERVIEW_MODULES, SECTION_IDS } from '../consts';
import { useOverviewGeneral } from '../hooks/use-protocol-overview';
import { formatDecimal, formatInteger, NO_VALUE } from 'utils/formatters';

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
      secondary: data && `${formatInteger(data.availableCapacity.eth)} ETH`,
    },
    {
      title: 'Last deposit',
      value: lastDeposit
        ? formatDate(lastDeposit.timestamp, 'd MMM')
        : undefined,
      secondary: lastDeposit
        ? `${formatDate(lastDeposit.timestamp, 'h:mm a')} · ${OVERVIEW_MODULES[lastDeposit.module].shortName}`
        : undefined,
    },
    {
      title: 'Buffered ether, ETH',
      value: data && orNotAvailable(data.bufferedEther, formatDecimal),
    },
    {
      title: 'Depositable ether, ETH',
      value: data && orNotAvailable(data.depositableEther, formatDecimal),
    },
    {
      title: 'Withdrawal queue, ETH',
      value: data && orNotAvailable(data.withdrawalQueue, formatDecimal),
    },
  ];

  return (
    <OverviewSection id={SECTION_IDS.general} title="General statistics">
      <Grid columns={{ base: 3, mdDown: 2, smDown: 1 }} gap={8}>
        {items.map(({ title, value, secondary }) => (
          <StatCard
            key={title}
            title={title}
            value={isPending ? <ValueSkeleton /> : (value ?? NO_VALUE)}
            subValue={secondary}
          />
        ))}
      </Grid>
    </OverviewSection>
  );
};
