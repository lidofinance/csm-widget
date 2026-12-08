import type { Chain } from 'viem';
import { hoodi, mainnet } from 'wagmi/chains';

import { CHAINS } from '@lidofinance/lido-ethereum-sdk';
import type { SUPPORTED_CHAINS } from '@lidofinance/lido-csm-sdk';

export const wagmiChainMap: Record<SUPPORTED_CHAINS, Chain> = {
  [CHAINS.Mainnet]: mainnet,
  [CHAINS.Hoodi]: hoodi,
};
