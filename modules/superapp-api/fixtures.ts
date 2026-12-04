import type { ApiModule, ApiStatisticsCounters } from './types';

// Test fixtures shaped like the Hoodi answers of the backend (2026-12-03).

export const apiModule = (overrides: Partial<ApiModule> = {}): ApiModule => ({
  id: 1,
  nonce: '2385',
  type: 'curated-onchain-v1',
  stakingModuleAddress: '0x5cDbE1590c083b5A2A64427fAA63A7cfDB91FbB5',
  moduleFee: 500,
  treasuryFee: 500,
  targetShare: 10_000,
  status: 0,
  name: 'curated-onchain-v1',
  lastDepositAt: 1_781_533_764,
  lastDepositBlock: 3_021_883,
  exitedValidatorsCount: '0',
  active: true,
  withdrawalCredentialsType: 1,
  lastChangedBlockHash: `0x${'ab'.repeat(32)}`,
  ...overrides,
});

export const apiStats = (
  overrides: Partial<ApiStatisticsCounters> = {},
): ApiStatisticsCounters => ({
  nodeOperatorsCount: '10',
  activeNodeOperatorsCount: '8',
  totalSigningKeys: '120',
  usedSigningKeys: '100',
  unusedSigningKeys: '20',
  stakingLimit: '110',
  stoppedValidators: '4',
  unusedBelowStakingLimit: '10',
  unusedOverStakingLimit: '10',
  depositableValidatorsCount: '7',
  totalWithdrawnKeys: null,
  ...overrides,
});
