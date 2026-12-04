import { CHAINS } from '@lidofinance/lido-ethereum-sdk';

import type { OverviewModuleKey } from 'features/protocol-overview/types';

// StakingRouter module ids of the modules the overview screens know, per
// chain. Module types are not unique (SimpleDVT and Sandbox are both
// curated-onchain-v1), so ids are mapped explicitly. A module not listed
// here (Sandbox on Hoodi) is left out of the screens.
const MODULE_KEYS_BY_CHAIN: Partial<
  Record<number, Partial<Record<number, OverviewModuleKey>>>
> = {
  [CHAINS.Mainnet]: {
    1: 'curated-v1',
    2: 'sdvt',
    3: 'csm',
    4: 'curated-v2',
    5: 'csm-0x02',
  },
  [CHAINS.Hoodi]: {
    1: 'curated-v1',
    2: 'sdvt',
    4: 'csm',
    5: 'curated-v2',
    6: 'csm-0x02',
  },
};

export const getOverviewModuleKey = (
  chainId: number,
  moduleId: number,
): OverviewModuleKey | undefined => MODULE_KEYS_BY_CHAIN[chainId]?.[moduleId];

export const getModuleId = (
  chainId: number,
  key: OverviewModuleKey,
): number | undefined => {
  const entry = Object.entries(MODULE_KEYS_BY_CHAIN[chainId] ?? {}).find(
    ([, value]) => value === key,
  );
  return entry ? Number(entry[0]) : undefined;
};
