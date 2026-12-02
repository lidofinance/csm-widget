import type { ModuleStats } from '../types';
import { getModuleCapacity } from './module-capacity';

const makeModule = (overrides: Partial<ModuleStats>): ModuleStats => ({
  module: 'csm',
  operators: 1,
  activeKeys: 1,
  bondCoverage: null,
  performance: null,
  activeStake: 100,
  availableCapacity: 50,
  stakeShareLimit: null,
  ...overrides,
});

describe('getModuleCapacity', () => {
  it('keeps the whole capacity when the module is unlimited', () => {
    expect(getModuleCapacity(makeModule({}), 1000)).toEqual({
      limitEth: null,
      upToLimit: null,
      excessOverLimit: 0,
      capacityWithinLimit: 50,
      barMax: 150,
    });
  });

  it('splits capacity at the limit', () => {
    // limit = 0.12 * 1000 = 120 → 20 fits, 30 is excess
    expect(
      getModuleCapacity(makeModule({ stakeShareLimit: 0.12 }), 1000),
    ).toEqual({
      limitEth: 120,
      upToLimit: 20,
      excessOverLimit: 30,
      capacityWithinLimit: 20,
      barMax: 150,
    });
  });

  it('scales the bar to the limit when the limit is above stake + capacity', () => {
    const result = getModuleCapacity(
      makeModule({ stakeShareLimit: 0.5 }),
      1000,
    );
    expect(result.upToLimit).toBe(400);
    expect(result.excessOverLimit).toBe(0);
    expect(result.barMax).toBe(500);
  });

  it('treats everything as excess when stake is already over the limit', () => {
    const result = getModuleCapacity(
      makeModule({ stakeShareLimit: 0.05 }),
      1000,
    );
    expect(result.upToLimit).toBe(0);
    expect(result.capacityWithinLimit).toBe(0);
    expect(result.excessOverLimit).toBe(50);
  });

  it('keeps a positive bar scale for an empty module', () => {
    expect(
      getModuleCapacity(
        makeModule({ activeStake: 0, availableCapacity: 0 }),
        1000,
      ).barMax,
    ).toBe(1);
  });
});
