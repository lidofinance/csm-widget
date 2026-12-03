import { API_ROUTES } from 'consts/api';

import { SUPPORTED_CHAINS } from '@lidofinance/lido-csm-sdk';
import { getApiUrl } from 'utils/get-api-url';
import { useUserConfig } from '../user-config';

// Mainnet is always needed (ETH to USD price, ENS lookup) besides the default chain.
export const useRpcUrl = (chainId: SUPPORTED_CHAINS) => {
  const { rpcUrls } = useUserConfig().savedUserConfig;

  return (
    rpcUrls[chainId] || getApiUrl(API_ROUTES.RPC, { chainId: String(chainId) })
  );
};
