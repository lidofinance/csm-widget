import { PROTOCOL_OVERVIEW_STUB } from 'features/protocol-overview/api/stub';
import { OVERVIEW_MODULE_KEYS } from 'features/protocol-overview/types';
import { getModuleOverviewStub } from './stub';

describe('module overview stub', () => {
  it.each(OVERVIEW_MODULE_KEYS)(
    '%s agrees with the overview stub',
    (module) => {
      const { stake, kpi } = getModuleOverviewStub(module);
      const overview = PROTOCOL_OVERVIEW_STUB.modules.find(
        (item) => item.module === module,
      );

      expect(stake.activeStake).toBe(overview?.activeStake);
      expect(stake.stakeShareLimit).toBe(overview?.stakeShareLimit);
      expect(kpi.activeOperators).toBe(overview?.operators);
      expect(stake.protocolStake).toBe(
        PROTOCOL_OVERVIEW_STUB.stake.protocolStake,
      );
    },
  );

  it.each(OVERVIEW_MODULE_KEYS)(
    '%s capacity breakdown adds up when present',
    (module) => {
      const { stake } = getModuleOverviewStub(module);
      if (!stake.depositableKeys) return;

      expect((stake.topUpCapacity ?? 0) + stake.depositableKeys.eth).toBe(
        stake.availableCapacity,
      );
    },
  );

  it.each(OVERVIEW_MODULE_KEYS)('%s operator types add up', (module) => {
    const { operatorTypes, stake } = getModuleOverviewStub(module);
    if (!operatorTypes) return;

    const sum = (key: 'operators' | 'stake') =>
      operatorTypes.types.reduce((total, row) => total + row[key], 0);

    expect(sum('operators')).toBe(operatorTypes.activeOperators);
    expect(sum('stake')).toBe(stake.activeStake);
  });
});
