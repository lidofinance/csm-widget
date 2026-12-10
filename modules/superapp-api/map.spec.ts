import { SuperappApiError } from './client';
import { apiModule, apiProtocol, apiStats, wei } from './fixtures';
import {
  activeKeysOf,
  daoFeeOf,
  depositableKeysOf,
  lastDepositAtOf,
  stakeShareLimitOf,
  toNumber,
  weiToEth,
  activeStakeOf,
  moduleCapacityOf,
  moduleTvlOf,
  protocolTvlOf,
  tvlAsOfOf,
  NO_BOND,
  bondCoverageOf,
  protocolBondCoverageOf,
} from './map';
import { getModuleId, getOverviewModuleKey } from './module-keys';

describe('superapp API mapping', () => {
  it('counts active keys as deposited minus exited, never below zero', () => {
    expect(activeKeysOf(apiStats())).toBe(96);
    expect(
      activeKeysOf(apiStats({ usedSigningKeys: '1', stoppedValidators: '2' })),
    ).toBe(0);
  });

  it('reads the stake share limit in basis points; 100 % is unlimited', () => {
    expect(stakeShareLimitOf(apiModule({ targetShare: 10_000 }))).toBeNull();
    expect(stakeShareLimitOf(apiModule({ targetShare: 150 }))).toBe(0.015);
  });

  it('reads the DAO fee in basis points', () => {
    expect(daoFeeOf(apiModule({ treasuryFee: 620 }))).toBe(0.062);
  });

  it('has no last deposit before the first one', () => {
    expect(lastDepositAtOf(apiModule({ lastDepositAt: 0 }))).toBeNull();
    expect(lastDepositAtOf(apiModule({ lastDepositAt: 5 }))).toBe(5);
  });

  it('prices depositable keys at 32 ETH', () => {
    expect(depositableKeysOf(apiStats())).toEqual({ keys: 7, eth: 224 });
  });
});

describe('module keys', () => {
  it('maps StakingRouter ids per chain', () => {
    expect(getOverviewModuleKey(560048, 4)).toBe('csm');
    expect(getOverviewModuleKey(1, 4)).toBe('curated-v2');
    expect(getModuleId(560048, 'csm-0x02')).toBe(6);
    expect(getModuleId(1, 'csm-0x02')).toBe(5);
  });

  it('leaves unknown modules and chains out', () => {
    expect(getOverviewModuleKey(560048, 3)).toBeUndefined(); // Sandbox
    expect(getOverviewModuleKey(17000, 1)).toBeUndefined();
    expect(getModuleId(17000, 'csm')).toBeUndefined();
  });
});

describe('toNumber', () => {
  it('reads canonical decimals', () => {
    expect(toNumber('0')).toBe(0);
    expect(toNumber('88277')).toBe(88_277);
  });

  it.each(['', '-1', '1.5', 'abc', null])('rejects %j', (value) => {
    expect(() => toNumber(value as unknown as string)).toThrow(
      SuperappApiError,
    );
  });
});

describe('weiToEth', () => {
  it.each([
    ['0', 0],
    ['1', 1e-18],
    ['1000000000000000000', 1],
    ['36773971277525463', 0.036773971277525463],
    ['18103659695990675172', 18.103659695990675],
    // beyond 2^53 wei: exact through BigInt, Number(wei) would round
    ['2324907594895834000000000', 2_324_907.594895834],
  ])('%s wei → %s ETH', (value, eth) => {
    expect(weiToEth(value)).toBeCloseTo(eth, 12);
  });

  it.each(['', '-1', '1.5', '1e18', ' 1', '0x10', null])(
    'rejects %j',
    (value) => {
      expect(() => weiToEth(value as unknown as string)).toThrow(
        SuperappApiError,
      );
    },
  );
});

describe('activeStakeOf', () => {
  const protocol = apiProtocol();

  it('reads the module row in ETH', () => {
    expect(activeStakeOf(protocol, 1)).toBe(76_288);
  });

  it('is null without the figures or without a row', () => {
    expect(activeStakeOf(null, 1)).toBeNull();
    expect(activeStakeOf(protocol, 99)).toBeNull();
  });
});

describe('TVL figures', () => {
  const protocol = apiProtocol();

  it('reads module TVL, protocol TVL and the report time', () => {
    expect(moduleTvlOf(protocol, 1)).toBe(76_233);
    expect(protocolTvlOf(protocol)).toBe(2_385_073);
    expect(tvlAsOfOf(protocol)).toBe(1_796_558_604);
  });

  it('is null without the figures, a row, or the fields', () => {
    expect(moduleTvlOf(null, 1)).toBeNull();
    expect(moduleTvlOf(protocol, 99)).toBeNull();
    expect(protocolTvlOf(null)).toBeNull();
    expect(tvlAsOfOf(null)).toBeNull();
    const old = apiProtocol({
      totalPooledEther: undefined,
      oracleReport: null,
      modules: [{ moduleId: 1, activeStake: '1', tvl: null }],
    });
    expect(moduleTvlOf(old, 1)).toBeNull();
    expect(protocolTvlOf(old)).toBeNull();
    expect(tvlAsOfOf(old)).toBeNull();
  });
});

describe('bond coverage', () => {
  const protocol = apiProtocol();

  it('reads a bonded module and the protocol total in ETH', () => {
    expect(bondCoverageOf(protocol, 6)).toBe(8_521);
    expect(protocolBondCoverageOf(protocol)).toBe(8_521);
  });

  it('tells a module without bonds from a missing figure', () => {
    expect(bondCoverageOf(protocol, 1)).toBe(NO_BOND);
    expect(bondCoverageOf(protocol, 99)).toBeNull();
    expect(bondCoverageOf(null, 6)).toBeNull();
    const old = apiProtocol({
      totalBondCoverage: undefined,
      modules: [{ moduleId: 6, activeStake: wei(1) }],
    });
    expect(bondCoverageOf(old, 6)).toBeNull();
    expect(protocolBondCoverageOf(old)).toBeNull();
  });
});

describe('activeKeysOf, legacy calcActive', () => {
  it('subtracts withdrawn keys when reported', () => {
    expect(activeKeysOf(apiStats({ totalWithdrawnKeys: '10' }))).toBe(90);
  });

  it('subtracts exited keys otherwise', () => {
    expect(activeKeysOf(apiStats({ totalWithdrawnKeys: null }))).toBe(96);
  });
});

describe('depositableKeysOf', () => {
  it('counts 32 ETH a key by default and 2048 for 0x02', () => {
    expect(depositableKeysOf(apiStats())).toEqual({ keys: 7, eth: 224 });
    expect(depositableKeysOf(apiStats(), 2048)).toEqual({
      keys: 7,
      eth: 14_336,
    });
  });
});

describe('moduleCapacityOf', () => {
  it('leaves a 0x02 module without active stake not available', () => {
    expect(
      moduleCapacityOf(
        apiModule({ withdrawalCredentialsType: 2, targetShare: 500 }),
        apiStats(),
        null,
      ),
    ).toEqual({
      availableCapacity: null,
      topUpCapacity: null,
      depositableKeys: { keys: 7, eth: 14_336 },
    });
  });

  it('does not need active stake for a 0x01 module', () => {
    expect(moduleCapacityOf(apiModule(), apiStats(), null)).toEqual({
      availableCapacity: 224,
      topUpCapacity: null,
      depositableKeys: { keys: 7, eth: 224 },
    });
  });
});
