import { config } from 'config';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import {
  assertSuperappChain,
  getModuleId,
  getModules,
  getModulesStatistics,
  getProtocolStatisticsOrNull,
  SUPERAPP_ERROR_CODES,
  SuperappApiError,
} from 'modules/superapp-api';

import type { ModuleOverview, ValMartPeriod, ValMartRanking } from '../types';
import { moduleFromSuperapp } from './from-superapp';

/**
 * Reads a module page from node-operators-superapp-backend. Fails when
 * SUPERAPP_API_URL is not set, a request fails, the backend serves another
 * chain or does not report the module; the page shows the error.
 */
export const fetchModuleOverview = async (
  module: OverviewModuleKey,
): Promise<ModuleOverview> => {
  const chainId = config.defaultChain;
  // Both answers are cached by the backend and shared with the overview screen
  const [modules, statistics, protocol] = await Promise.all([
    getModules(),
    getModulesStatistics(),
    // Needs the backend's EL RPC; without it the KAPI figures still show
    getProtocolStatisticsOrNull(),
    assertSuperappChain(chainId),
  ]);
  const moduleId = getModuleId(chainId, module);
  const apiModule = modules.data.find(({ id }) => id === moduleId);
  const stats = statistics.data.find((row) => row.moduleId === moduleId)?.stats;
  if (!apiModule || !stats) {
    throw new SuperappApiError(
      '/v1/modules',
      null,
      SUPERAPP_ERROR_CODES.moduleNotFound,
    );
  }
  return moduleFromSuperapp(module, apiModule, stats, protocol);
};

/** The API has no ValMart ranking yet: `null` is "not available yet" */
export const fetchValMartRanking = async (
  _period: ValMartPeriod,
): Promise<ValMartRanking | null> => null;
