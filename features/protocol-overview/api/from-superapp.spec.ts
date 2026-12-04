import { SuperappApiError } from 'modules/superapp-api';
import { apiModule, apiStats } from 'modules/superapp-api/fixtures';

import { overviewFromSuperapp } from './from-superapp';

const HOODI = 560048;
const block = { number: 1, hash: `0x${'00'.repeat(32)}`, timestamp: 1 };

describe('overviewFromSuperapp', () => {
  const modules = {
    block,
    data: [
      apiModule({ id: 1, lastDepositAt: 100 }),
      apiModule({ id: 3, name: 'Sandbox', lastDepositAt: 900 }),
      apiModule({
        id: 6,
        lastDepositAt: 200,
        targetShare: 200,
        withdrawalCredentialsType: 2,
      }),
    ],
  };
  const statistics = {
    block,
    summary: apiStats(),
    data: [
      { moduleId: 1, stats: apiStats() },
      { moduleId: 3, stats: apiStats({ activeNodeOperatorsCount: '50' }) },
      {
        moduleId: 6,
        stats: apiStats({
          activeNodeOperatorsCount: '3',
          depositableValidatorsCount: '1',
        }),
      },
    ],
  };
  const result = overviewFromSuperapp(HOODI, modules, statistics);

  it('maps known modules only, in the UI order', () => {
    expect(result.modules).toEqual([
      {
        module: 'curated-v1',
        operators: 8,
        activeKeys: 96,
        stakeShareLimit: null,
        availableCapacity: 224,
        bondCoverage: null,
        performance: null,
        activeStake: null,
      },
      {
        module: 'csm-0x02',
        operators: 3,
        activeKeys: 96,
        stakeShareLimit: 0.02,
        // top-ups of 0x02 modules are not served yet
        availableCapacity: null,
        bondCoverage: null,
        performance: null,
        activeStake: null,
      },
    ]);
  });

  it('sums operators and capacity over known modules', () => {
    expect(result.kpi.activeOperators).toBe(11);
    expect(result.general.availableCapacity).toEqual({ keys: 8, eth: 256 });
  });

  it('takes the latest deposit among known modules', () => {
    expect(result.general.lastDeposit).toEqual({
      module: 'csm-0x02',
      timestamp: 200,
    });
  });

  it('marks everything without a source as not available', () => {
    expect(result.kpi).toMatchObject({
      tvl: null,
      performance: null,
      gini: null,
      countries: null,
    });
    expect(result.general).toMatchObject({
      bondCoverage: null,
      bufferedEther: null,
      depositableEther: null,
      withdrawalQueue: null,
    });
    expect(result).toMatchObject({
      stake: null,
      queues: null,
      clients: null,
      geo: null,
      infra: null,
    });
  });

  it('fails instead of showing zeros for a chain it does not know', () => {
    expect(() => overviewFromSuperapp(1234, modules, statistics)).toThrow(
      SuperappApiError,
    );
  });

  it('fails when a known module has no statistics', () => {
    const withExtra = {
      ...modules,
      data: [...modules.data, apiModule({ id: 4 })],
    };
    expect(() => overviewFromSuperapp(HOODI, withExtra, statistics)).toThrow(
      SuperappApiError,
    );
  });
});
