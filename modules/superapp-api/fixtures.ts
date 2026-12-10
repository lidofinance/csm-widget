import type {
  ApiModule,
  ApiProtocolStatisticsResponse,
  ApiStatisticsCounters,
} from './types';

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

const ETH = 10n ** 18n;
/** Whole ETH as a wei string */
export const wei = (eth: number | bigint) => (BigInt(eth) * ETH).toString();

export const apiProtocol = (
  overrides: Partial<ApiProtocolStatisticsResponse> = {},
): ApiProtocolStatisticsResponse => ({
  bufferedEther: '18103659695990675172',
  depositableEther: '18066885724713149709',
  withdrawalQueue: '36773971277525463',
  nextDepositModuleId: 4,
  totalStake: wei(2_324_907),
  totalPooledEther: wei(2_385_073),
  totalModulesTvl: wei(2_373_545),
  totalBondCoverage: wei(8_521),
  oracleReport: { refSlot: 4_528_767, timestamp: 1_796_558_604 },
  modules: [
    {
      moduleId: 1,
      activeStake: wei(76_288),
      tvl: wei(76_233),
      bondCoverage: null,
    },
    { moduleId: 3, activeStake: wei(64), tvl: wei(62), bondCoverage: null },
    {
      moduleId: 6,
      activeStake: wei(135_246),
      tvl: wei(135_300),
      bondCoverage: wei(8_521),
    },
  ],
  block: { number: 4_145_302, hash: `0x${'cd'.repeat(32)}`, timestamp: 1 },
  ...overrides,
});
