import type { OverviewModuleKey } from 'features/protocol-overview/types';
import type { ModuleOverview, ValMartPeriod, ValMartRanking } from '../types';
import { getModuleOverviewStub } from './stub';
import { getValMartStub } from './valmart-stub';

// TODO: replace the stubs with the module API once it is designed (atlas research note
// 2026-11-25-module-pages-data-gaps)
export const fetchModuleOverview = async (
  module: OverviewModuleKey,
): Promise<ModuleOverview> => getModuleOverviewStub(module);

export const fetchValMartRanking = async (
  period: ValMartPeriod,
): Promise<ValMartRanking> => getValMartStub(period);
