import {
  apiModule,
  apiProtocol,
  apiStats,
  wei,
} from 'modules/superapp-api/fixtures';

import { moduleFromSuperapp } from './from-superapp';

describe('moduleFromSuperapp', () => {
  it('maps a 0x01 module and derives its capacity from depositable keys', () => {
    const result = moduleFromSuperapp(
      'curated-v1',
      apiModule({ treasuryFee: 500, targetShare: 10_000, lastDepositAt: 0 }),
      apiStats(),
      null,
    );
    expect(result.module).toBe('curated-v1');
    expect(result.kpi).toEqual({
      tvl: null,
      tvlHistory: [],
      performance: null,
      activeOperators: 8,
      gini: null,
      daoFee: 0.05,
    });
    expect(result.stake).toEqual({
      activeKeys: 96,
      activeKeysDelta: null,
      lastDepositAt: null,
      nextOperator: null,
      activeStakeHistory: [],
      activeStakeSource: null,
      activeStake: null,
      availableCapacity: 224,
      topUpCapacity: null,
      depositableKeys: { keys: 7, eth: 224 },
      stakeShareLimit: null,
      protocolStake: null,
    });
    expect(result.operatorTypes).toBeNull();
    expect(result.depositQueue).toBeNull();
  });

  it('leaves the capacity of a 0x02 module not available', () => {
    const result = moduleFromSuperapp(
      'csm-0x02',
      apiModule({ withdrawalCredentialsType: 2, targetShare: 200 }),
      apiStats(),
      null,
    );
    expect(result.stake.availableCapacity).toBeNull();
    expect(result.stake.topUpCapacity).toBeNull();
    expect(result.stake.depositableKeys).toEqual({ keys: 7, eth: 224 });
    expect(result.stake.stakeShareLimit).toBe(0.02);
  });

  it('takes active stake and the protocol total from the protocol figures', () => {
    const result = moduleFromSuperapp(
      'curated-v1',
      apiModule({ id: 1 }),
      apiStats(),
      apiProtocol({ totalStake: wei(2_324_907) }),
    );
    expect(result.stake.activeStake).toBe(76_288);
    expect(result.stake.protocolStake).toBe(2_324_907);
    // no history source yet
    expect(result.stake.activeStakeHistory).toEqual([]);
    expect(result.stake.activeStakeSource).toBeNull();
  });

  it('has no active stake for a module without a stake row', () => {
    const result = moduleFromSuperapp(
      'sdvt',
      apiModule({ id: 2 }),
      apiStats(),
      apiProtocol(),
    );
    expect(result.stake.activeStake).toBeNull();
    expect(result.stake.protocolStake).not.toBeNull();
  });
});
