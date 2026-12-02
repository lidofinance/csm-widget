import {
  DataList,
  DataListRow,
  ProgressBar,
  ProgressBarLegendMark,
  Stack,
  Typography,
} from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import { formatInteger, formatShare } from 'utils/formatters';
import { CapacityInput, getModuleCapacity } from '../utils/module-capacity';

const ACTIVE_COLOR = 'active';
const CAPACITY_COLOR = 'var(--lido-app-ui-palette-blue-300)';
const EXCESS_COLOR = 'var(--lido-app-ui-palette-red-300)';
const UNLIMITED = 'Unlimited';

type CapacityBreakdownProps = CapacityInput & {
  /** Accessible name of the bar */
  label: string;
  totalStake: number;
  showUpToLimit?: boolean;
  /** Rows between the limit and the stake share */
  extraRows?: ReactNode;
};

/** Stake bar with active stake, capacity within the limit, excess and the limit marker, plus its legend */
export const CapacityBreakdown: FC<CapacityBreakdownProps> = ({
  label,
  totalStake,
  showUpToLimit,
  extraRows,
  ...stats
}) => {
  const capacity = getModuleCapacity(stats, totalStake);
  const hasLimit = capacity.limitEth !== null;
  const stakeShare = totalStake ? stats.activeStake / totalStake : 0;

  return (
    <Stack direction="column" gap={12} align="stretch">
      {/* TODO: hatched capacity segment + red excess — ProgressBar extension in lido-app-ui */}
      <ProgressBar
        aria-label={label}
        max={capacity.barMax}
        limit={capacity.limitEth ?? undefined}
        segments={[
          { value: stats.activeStake, color: ACTIVE_COLOR },
          { value: capacity.capacityWithinLimit, color: CAPACITY_COLOR },
          { value: capacity.excessOverLimit, color: EXCESS_COLOR },
        ]}
      />
      <DataList>
        <DataListRow
          icon={<ProgressBarLegendMark color={ACTIVE_COLOR} />}
          label="Active stake, ETH"
          value={formatInteger(stats.activeStake)}
        />
        <DataListRow
          icon={<ProgressBarLegendMark color={CAPACITY_COLOR} />}
          label="Available capacity, ETH"
          value={formatInteger(stats.availableCapacity)}
        />
        {capacity.excessOverLimit > 0 && (
          <DataListRow
            icon={<ProgressBarLegendMark color={EXCESS_COLOR} />}
            label="Excess over limit, ETH"
            value={formatInteger(capacity.excessOverLimit)}
          />
        )}
        {hasLimit && (
          <DataListRow
            icon={<ProgressBarLegendMark variant="limit" />}
            label="Stake share limit, ETH"
            value={formatInteger(capacity.limitEth ?? 0)}
          />
        )}
        {extraRows}
        {showUpToLimit && (
          <DataListRow
            label={hasLimit ? 'Up to limit, ETH' : 'Up to limit'}
            value={
              capacity.upToLimit === null ? (
                <Typography as="span" variant="body" color="tertiary">
                  {UNLIMITED}
                </Typography>
              ) : (
                formatInteger(capacity.upToLimit)
              )
            }
          />
        )}
        <DataListRow
          label="Stake share"
          value={
            <span>
              <Typography as="span" variant="body" weight="semibold">
                {formatShare(stakeShare)}
              </Typography>{' '}
              <Typography as="span" variant="body" color="tertiary">
                /{' '}
                {stats.stakeShareLimit === null
                  ? UNLIMITED
                  : formatShare(stats.stakeShareLimit)}
              </Typography>
            </span>
          }
        />
      </DataList>
    </Stack>
  );
};
