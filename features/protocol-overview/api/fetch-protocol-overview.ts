import { config } from 'config';
import {
  assertSuperappChain,
  getModules,
  getModulesStatistics,
} from 'modules/superapp-api';

import type { ProtocolOverview } from '../types';
import { overviewFromSuperapp } from './from-superapp';

/**
 * Reads the overview from node-operators-superapp-backend. Fails when
 * SUPERAPP_API_URL is not set, a request fails or the backend serves another
 * chain; the page shows the error.
 */
export const fetchProtocolOverview = async (): Promise<ProtocolOverview> => {
  const chainId = config.defaultChain;
  const [modules, statistics] = await Promise.all([
    getModules(),
    getModulesStatistics(),
    assertSuperappChain(chainId),
  ]);
  return overviewFromSuperapp(chainId, modules, statistics);
};
