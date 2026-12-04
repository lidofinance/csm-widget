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
import {
  getModuleCapacity,
  type ModuleCapacity,
} from '../utils/module-capacity';
import { orNotAvailable } from './section-state';

const ACTIVE_COLOR = 'active';
const CAPACITY_COLOR = 'var(--lido-app-ui-palette-blue-300)';
const EXCESS_COLOR = 'var(--lido-app-ui-palette-red-300)';
const UNLIMITED = 'Unlimited';

type CapacityBreakdownProps = {
  /** Accessible name of the bar */
  label: string;
  /** Protocol total stake; null when not available yet */
  totalStake: number | null;
  /** null when not available yet */
  activeStake: number | null;
  /** null when not available yet */
  availableCapacity: number | null;
  /** Stake share limit, 0..1; null means unlimited */
  stakeShareLimit: number | null;
  showUpToLimit?: boolean;
  /** Rows between the limit and the stake share */
  extraRows?: ReactNode;
};

const Unlimited: FC = () => (
  <Typography as="span" variant="body" color="tertiary">
    {UNLIMITED}
  </Typography>
);

const CapacityBar: FC<{
  label: string;
  activeStake: number;
  capacity: ModuleCapacity;
}> = ({ label, activeStake, capacity }) => (
  // TODO: hatched capacity segment + red excess — ProgressBar extension in lido-app-ui
  <ProgressBar
    aria-label={label}
    max={capacity.barMax}
    limit={capacity.limitEth ?? undefined}
    segments={[
      { value: activeStake, color: ACTIVE_COLOR },
      { value: capacity.capacityWithinLimit, color: CAPACITY_COLOR },
      { value: capacity.excessOverLimit, color: EXCESS_COLOR },
    ]}
  />
);

/**
 * Stake bar with active stake, capacity within the limit, excess and the limit
 * marker, plus its legend. Without the stake figures (not served by the API
 * yet) the bar is left out and the rows that need them say "not available".
 */
export const CapacityBreakdown: FC<CapacityBreakdownProps> = ({
  label,
  totalStake,
  activeStake,
  availableCapacity,
  stakeShareLimit,
  showUpToLimit,
  extraRows,
}) => {
  const capacity =
    totalStake !== null && activeStake !== null && availableCapacity !== null
      ? getModuleCapacity(
          { activeStake, availableCapacity, stakeShareLimit },
          totalStake,
        )
      : null;
  const hasLimit = stakeShareLimit !== null;
  // With every figure known the rows come from the same numbers as the bar;
  // otherwise only the limit itself can still be known
  const limitEth = capacity
    ? capacity.limitEth
    : hasLimit && totalStake !== null
      ? stakeShareLimit * totalStake
      : null;
  const upToLimit = capacity ? capacity.upToLimit : null;
  const stakeShare =
    totalStake !== null && activeStake !== null
      ? totalStake
        ? activeStake / totalStake
        : 0
      : null;

  return (
    <Stack direction="column" gap={12} align="stretch">
      {capacity && activeStake !== null && (
        <CapacityBar
          label={label}
          activeStake={activeStake}
          capacity={capacity}
        />
      )}
      <DataList>
        <DataListRow
          icon={<ProgressBarLegendMark color={ACTIVE_COLOR} />}
          label="Active stake, ETH"
          value={orNotAvailable(activeStake, formatInteger)}
        />
        <DataListRow
          icon={<ProgressBarLegendMark color={CAPACITY_COLOR} />}
          label="Available capacity, ETH"
          value={orNotAvailable(availableCapacity, formatInteger)}
        />
        {capacity && capacity.excessOverLimit > 0 && (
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
            value={orNotAvailable(limitEth, formatInteger)}
          />
        )}
        {extraRows}
        {showUpToLimit && (
          <DataListRow
            label={hasLimit ? 'Up to limit, ETH' : 'Up to limit'}
            value={
              hasLimit ? (
                orNotAvailable(upToLimit, formatInteger)
              ) : (
                <Unlimited />
              )
            }
          />
        )}
        <DataListRow
          label="Stake share"
          value={
            <span>
              <Typography as="span" variant="body" weight="semibold">
                {orNotAvailable(stakeShare, (share) => formatShare(share))}
              </Typography>{' '}
              <Typography as="span" variant="body" color="tertiary">
                /{' '}
                {stakeShareLimit === null
                  ? UNLIMITED
                  : formatShare(stakeShareLimit)}
              </Typography>
            </span>
          }
        />
      </DataList>
    </Stack>
  );
};
