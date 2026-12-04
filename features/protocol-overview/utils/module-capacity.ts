export type ModuleCapacity = {
  /** Stake share limit in ETH; null when the module is unlimited */
  limitEth: number | null;
  /** ETH the module can still receive before it hits the limit; null when unlimited */
  upToLimit: number | null;
  /** Part of the available capacity that sits beyond the limit */
  excessOverLimit: number;
  /** Available capacity that fits under the limit */
  capacityWithinLimit: number;
  /** Bar scale: the largest of stake + capacity and the limit */
  barMax: number;
};

export type CapacityInput = {
  activeStake: number;
  availableCapacity: number;
  /** Stake share limit, 0..1; null means unlimited */
  stakeShareLimit: number | null;
};

export const getModuleCapacity = (
  { activeStake, availableCapacity, stakeShareLimit }: CapacityInput,
  totalStake: number,
): ModuleCapacity => {
  const stake = Math.max(0, activeStake);
  const capacity = Math.max(0, availableCapacity);
  const filled = stake + capacity;

  if (stakeShareLimit === null) {
    return {
      limitEth: null,
      upToLimit: null,
      excessOverLimit: 0,
      capacityWithinLimit: capacity,
      barMax: Math.max(filled, 1),
    };
  }

  const limitEth = stakeShareLimit * totalStake;
  const upToLimit = Math.max(0, limitEth - stake);
  const capacityWithinLimit = Math.min(capacity, upToLimit);

  return {
    limitEth,
    upToLimit,
    excessOverLimit: capacity - capacityWithinLimit,
    capacityWithinLimit,
    barMax: Math.max(filled, limitEth, 1),
  };
};
