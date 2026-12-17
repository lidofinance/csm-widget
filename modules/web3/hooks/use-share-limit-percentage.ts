import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { useShareLimit } from './use-share-limit';

export const useShareLimitPercentage = (module?: MODULE_NAME) => {
  return useShareLimit({ module, select: (data) => data.shareLimit });
};
