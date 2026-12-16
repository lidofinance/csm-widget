import {
  Grid,
  InfoTooltip,
  Stack,
  StatItem,
  Typography,
} from '@lidofinance/lido-app-ui';
import { TOKENS } from '@lidofinance/lido-csm-sdk';
import {
  BOND_EXCESS,
  BOND_INSUFFICIENT,
  BOND_INSUFFICIENT_HELP,
} from 'consts/text';
import { getNextDistribution, useFrameInfo } from 'modules/web3';
import { FC, ReactNode } from 'react';
import { StatsCardShell } from 'shared/components/stats-card';
import { FormatToken } from 'shared/formatters';
import { NEGATIVE_FIELDS, useNegativeMetadata } from './negative-metadata';
import { UsdValue } from './usd-value';
import { useBondStats } from './use-bond-stats';

import BondIcon from 'assets/balance/bond.svg?react';
import RequiredIcon from 'assets/balance/required.svg?react';
import RewardsIcon from 'assets/balance/rewards.svg?react';

export const INFO_TEST_ID = {
  info: 'iconTooltip',
  infoContent: 'tooltipWrapper',
};
const TOOLTIP_TEST_ID = {
  root: INFO_TEST_ID.info,
  content: INFO_TEST_ID.infoContent,
};
const STATS_COLUMNS = { base: 3, mdDown: 1 };

type Props = {
  header?: ReactNode;
  actions?: ReactNode;
};

type AmountProps = { amount: bigint; error?: boolean; symbol?: string };

// the stat label carries the unit, so the value drops the token symbol
const Amount: FC<AmountProps> = ({ amount, error, symbol = '' }) => {
  const value = (
    <FormatToken amount={amount} token={TOKENS.steth} symbol={symbol} />
  );
  return error ? (
    <Typography variant="inherit" color="error">
      {value}
    </Typography>
  ) : (
    value
  );
};

type InlineRowProps = {
  label: ReactNode;
  info: ReactNode;
  value: ReactNode;
  dataTestId: string;
};

const InlineRow: FC<InlineRowProps> = ({ label, info, value, dataTestId }) => (
  <Stack
    direction="row"
    align="center"
    gap={4}
    dataTestId={{ root: dataTestId }}
  >
    <Typography as="span" color="secondary">
      {label}
    </Typography>
    <Typography as="span" weight="semibold">
      {value}
    </Typography>
    <InfoTooltip content={info} dataTestId={TOOLTIP_TEST_ID} />
  </Stack>
);

export const BondStatsCard: FC<Props> = ({ header, actions }) => {
  const { bond, rewards, splittable, isPending } = useBondStats();
  const { data: nextDistribution } = useFrameInfo(getNextDistribution);
  const negativeMetadata = useNegativeMetadata();

  const negative = bond ? NEGATIVE_FIELDS.filter((field) => bond[field]) : [];
  const isInsufficient = !!bond?.isInsufficient;
  const bondAmount = bond ? (isInsufficient ? -bond.delta : bond.delta) : 0n;

  return (
    <StatsCardShell
      header={header}
      actions={actions}
      dataTestId="bondStatsCard"
    >
      <Grid columns={STATS_COLUMNS} gap={24}>
        <Stack gap={8}>
          <StatItem
            align="left"
            label="Rewards, stETH"
            titleIcon={<RewardsIcon />}
            info={`The rewards amount available to claim, obtained from all active validators of the Node Operator. Next rewards distribution is expected ${nextDistribution}.`}
            dataTestId={{ ...INFO_TEST_ID, root: 'rewardsStat' }}
            loading={isPending || !rewards}
            value={rewards && <Amount amount={rewards.available} />}
            subValue={rewards && <UsdValue amount={rewards.available} />}
          />
          {splittable > 0n && (
            <InlineRow
              label="To splitters:"
              info="Portion of rewards routed to splitters"
              value={<Amount amount={splittable} symbol="stETH" />}
              dataTestId="toSplittersRow"
            />
          )}
        </Stack>
        <Stack gap={8}>
          <StatItem
            align="left"
            label={`${isInsufficient ? BOND_INSUFFICIENT : BOND_EXCESS}, stETH`}
            titleIcon={<BondIcon />}
            info={
              isInsufficient
                ? BOND_INSUFFICIENT_HELP
                : bond?.locked
                  ? 'Locked bond has not been burned yet but cannot be claimed, so it is not displayed as part of your Excess Bond'
                  : 'The bond amount available to claim without having to exit validators. Increases daily.'
            }
            dataTestId={{ ...INFO_TEST_ID, root: 'excessBondStat' }}
            loading={isPending || !bond}
            value={
              bond && <Amount amount={bondAmount} error={isInsufficient} />
            }
            subValue={bond && <UsdValue amount={bondAmount} />}
          />
          {bond && negative.length > 0 && (
            <Stack gap={4}>
              {negative.map((field) => (
                <InlineRow
                  key={field}
                  label={negativeMetadata[field].title}
                  info={negativeMetadata[field].tooltip}
                  value={
                    <Amount
                      amount={bond[field]}
                      error
                      symbol={field === 'locked' ? 'ETH' : 'stETH'}
                    />
                  }
                  dataTestId={`${field}BondRow`}
                />
              ))}
            </Stack>
          )}
        </Stack>
        <StatItem
          align="left"
          label="Required bond, stETH"
          titleIcon={<RequiredIcon />}
          info="The amount of bond required for all submitted keys of the Node Operator"
          dataTestId={{ ...INFO_TEST_ID, root: 'requiredBondStat' }}
          loading={isPending || !bond}
          value={bond && <Amount amount={bond.required} />}
          subValue={bond && <UsdValue amount={bond.required} />}
        />
      </Grid>
    </StatsCardShell>
  );
};
