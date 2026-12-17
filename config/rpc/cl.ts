import { API_ROUTES } from 'consts/api';

import { getApiUrl } from 'utils/get-api-url';
import { config } from '../get-config';
import { useUserConfig } from '../user-config';

export const useClApiUrl = () => {
  const { clApiUrls } = useUserConfig().savedUserConfig;
  const { defaultChain } = config;

  return (
    clApiUrls[defaultChain] || getApiUrl(`${API_ROUTES.CL}/${defaultChain}`)
  );
};
