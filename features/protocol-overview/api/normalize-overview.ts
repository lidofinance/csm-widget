import { OVERVIEW_MODULE_KEYS, type OverviewModuleKey } from '../types';

export const isOverviewModuleKey = (key: unknown): key is OverviewModuleKey =>
  OVERVIEW_MODULE_KEYS.includes(key as OverviewModuleKey);
