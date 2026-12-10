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
      tvlAsOf: null,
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
    expect(result.depositQueue).toEqual({ keys: 7, eth: 224, history: [] });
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
    // a 0x02 key holds up to 2048 ETH
    expect(result.stake.depositableKeys).toEqual({ keys: 7, eth: 14_336 });
    expect(result.stake.stakeShareLimit).toBe(0.02);
    // the queue holds initial deposits: 32 ETH per key, not 2048
    expect(result.depositQueue).toEqual({ keys: 7, eth: 224, history: [] });
  });

  it('shows an empty deposit queue as zero keys, not as missing', () => {
    const result = moduleFromSuperapp(
      'csm',
      apiModule(),
      apiStats({ depositableValidatorsCount: '0' }),
      null,
    );
    expect(result.depositQueue).toEqual({ keys: 0, eth: 0, history: [] });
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
    // TVL is the CL balance from the oracle report, not active stake
    expect(result.kpi.tvl).toBe(76_233);
    expect(result.kpi.tvlAsOf).toBe(1_796_558_604);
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

  describe('capacity of a 0x02 module', () => {
    const module0x02 = apiModule({
      id: 6,
      withdrawalCredentialsType: 2,
      targetShare: 800,
    });
    // 96 active keys (100 used − 4 stopped), 7 depositable
    const stats = apiStats();

    it('adds the top-up room of active keys to the depositable keys', () => {
      const result = moduleFromSuperapp(
        'csm-0x02',
        module0x02,
        stats,
        apiProtocol({ modules: [{ moduleId: 6, activeStake: wei(150_000) }] }),
      );
      // 96 × 2048 − 150,000 = 46,608; + 7 × 2048 = 14,336
      expect(result.stake.topUpCapacity).toBe(46_608);
      expect(result.stake.availableCapacity).toBe(46_608 + 14_336);
    });

    it('clamps a negative top-up at 0', () => {
      const result = moduleFromSuperapp(
        'csm-0x02',
        module0x02,
        stats,
        apiProtocol({ modules: [{ moduleId: 6, activeStake: wei(250_000) }] }),
      );
      expect(result.stake.topUpCapacity).toBe(0);
      expect(result.stake.availableCapacity).toBe(14_336);
    });

    it('counts active keys from withdrawn keys when reported', () => {
      const result = moduleFromSuperapp(
        'csm-0x02',
        module0x02,
        apiStats({ totalWithdrawnKeys: '10' }),
        apiProtocol({ modules: [{ moduleId: 6, activeStake: wei(150_000) }] }),
      );
      expect(result.stake.activeKeys).toBe(90);
      // 90 × 2048 − 150,000
      expect(result.stake.topUpCapacity).toBe(34_320);
    });

    it('has no capacity at a 0 % stake share limit', () => {
      const result = moduleFromSuperapp(
        'csm-0x02',
        apiModule({ id: 6, withdrawalCredentialsType: 2, targetShare: 0 }),
        stats,
        apiProtocol(),
      );
      expect(result.stake.topUpCapacity).toBe(0);
      expect(result.stake.availableCapacity).toBe(0);
    });
  });

  it('gives a 0x01 module no capacity at a 0 % stake share limit', () => {
    const result = moduleFromSuperapp(
      'curated-v1',
      apiModule({ targetShare: 0 }),
      apiStats(),
      null,
    );
    expect(result.stake.availableCapacity).toBe(0);
    expect(result.stake.topUpCapacity).toBeNull();
    expect(result.stake.depositableKeys).toEqual({ keys: 7, eth: 224 });
  });
});
