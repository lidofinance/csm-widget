import {
  OVERVIEW_MODULE_KEYS,
  type OverviewModuleKey,
  type ProtocolOverview,
} from '../types';

export const isOverviewModuleKey = (key: unknown): key is OverviewModuleKey =>
  OVERVIEW_MODULE_KEYS.includes(key as OverviewModuleKey);

/** Drops rows for modules the UI has no metadata for, so a new module in the API can't crash the page */
export const normalizeOverview = (data: ProtocolOverview): ProtocolOverview => {
  const { general, stake, modules } = data;

  return {
    ...data,
    general: {
      ...general,
      lastDeposit:
        general.lastDeposit && isOverviewModuleKey(general.lastDeposit.module)
          ? general.lastDeposit
          : null,
    },
    stake: {
      ...stake,
      modules: stake.modules.filter(({ module }) =>
        isOverviewModuleKey(module),
      ),
      nextDepositModule: isOverviewModuleKey(stake.nextDepositModule)
        ? stake.nextDepositModule
        : null,
    },
    modules: modules.filter(({ module }) => isOverviewModuleKey(module)),
  };
};
