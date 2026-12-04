import { SuperappApiError } from './client';
import { apiModule, apiStats } from './fixtures';
import {
  activeKeysOf,
  daoFeeOf,
  depositableKeysOf,
  lastDepositAtOf,
  stakeShareLimitOf,
  toNumber,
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
