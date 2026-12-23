import { BondBalance, PERCENT_BASIS } from '@lidofinance/lido-csm-sdk';
import { formatBalance } from 'utils/format-balance';

// Dashboard cards show up to 4 decimals without trailing zeros
export const toUiAmount = (amount: bigint) =>
  formatBalance(amount, { trimTrailingZeros: true }).trimmed;

export const getTotalShare = (feeSplits: readonly { share: bigint }[]) =>
  feeSplits.reduce((sum, split) => sum + split.share, 0n);

// "Rewards to splitters" row of the "Your balance" card
export const getSplittable = (rewards: bigint, totalShare: bigint) =>
  (rewards * totalShare) / PERCENT_BASIS;

// "Available to claim" card: claimable bond + rewards minus the splitters' cut
export const getAvailableToClaim = (
  bond: BondBalance,
  rewards: bigint,
  totalShare: bigint,
) => {
  const total =
    bond.current + rewards - bond.required - bond.locked - bond.debt;
  const claimable = total > 0n ? total : 0n;
  const pending = bond.pendingToSplit + rewards;
  const splittableGross = claimable < pending ? claimable : pending;
  return claimable - (splittableGross * totalShare) / PERCENT_BASIS;
};
