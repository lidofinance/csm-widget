import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { OverviewModuleKey } from 'features/protocol-overview/types';
import { getOverviewModuleKey } from 'modules/superapp-api';

// Modules whose operator page is built; CM, Curated v1 and SimpleDVT follow
const SDK_MODULES: Partial<Record<OverviewModuleKey, MODULE_NAME>> = {
  csm: MODULE_NAME.CSM,
  'csm-0x02': MODULE_NAME.CSM_02,
};

/** The SDK module of a StakingRouter module id, if its page is built */
export const getSdkModule = (chainId: number, moduleId: number) => {
  const key = getOverviewModuleKey(chainId, moduleId);
  return key && SDK_MODULES[key];
};
