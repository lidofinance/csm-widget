import { SuperappApiError } from 'modules/superapp-api';
import {
  apiModule,
  apiProtocol,
  apiStats,
  wei,
} from 'modules/superapp-api/fixtures';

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
  const result = overviewFromSuperapp(HOODI, modules, statistics, null);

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
    // curated-v1: 7 × 32; csm-0x02: 1 × 2048, its top-up unknown without
    // the protocol figures, so the ETH is a lower bound
    expect(result.general.availableCapacity).toEqual({
      keys: 8,
      eth: 224 + 2048,
      isLowerBound: true,
    });
  });

  it('takes the latest deposit among known modules', () => {
    expect(result.general.lastDeposit).toEqual({
      module: 'csm-0x02',
      timestamp: 200,
    });
  });

  it('marks everything without a source as not available (no protocol figures)', () => {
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
    expect(() => overviewFromSuperapp(1234, modules, statistics, null)).toThrow(
      SuperappApiError,
    );
  });

  it('fails when a known module has no statistics', () => {
    const withExtra = {
      ...modules,
      data: [...modules.data, apiModule({ id: 4 })],
    };
    expect(() =>
      overviewFromSuperapp(HOODI, withExtra, statistics, null),
    ).toThrow(SuperappApiError);
  });

  describe('with the protocol figures', () => {
    const protocol = apiProtocol({
      // module 3 is Hoodi Sandbox: not shown, but part of the protocol total
      totalStake: wei(76_288 + 64 + 135_246),
    });
    const full = overviewFromSuperapp(HOODI, modules, statistics, protocol);

    it('fills buffered, depositable ether and the withdrawal queue', () => {
      expect(full.general.bufferedEther).toBeCloseTo(18.103659695991, 10);
      expect(full.general.depositableEther).toBeCloseTo(18.066885724713, 10);
      expect(full.general.withdrawalQueue).toBeCloseTo(
        0.036773971277525463,
        15,
      );
    });

    it('gives each known module its active stake', () => {
      expect(
        full.modules.map(({ module, activeStake }) => [module, activeStake]),
      ).toEqual([
        ['curated-v1', 76_288],
        ['csm-0x02', 135_246],
      ]);
    });

    it('splits total pooled ether by module TVL, the rest is "other"', () => {
      expect(full.stake).toEqual({
        tvl: {
          total: 2_385_073,
          modules: [
            { module: 'curated-v1', tvl: 76_233 },
            { module: 'csm-0x02', tvl: 135_300 },
          ],
          // buffered and pending ether, plus Sandbox (module 3)
          other: 2_385_073 - 76_233 - 135_300,
          asOf: 1_796_558_604,
        },
        protocolStake: 76_288 + 64 + 135_246,
        nextDepositModule: 'csm',
      });
    });

    it('fills bond coverage: the total, a bonded module and a module without bonds', () => {
      expect(full.general.bondCoverage).toBe(8_521);
      expect(
        full.modules.map(({ module, bondCoverage }) => [module, bondCoverage]),
      ).toEqual([
        ['curated-v1', 'no-bond'],
        ['csm-0x02', 8_521],
      ]);
    });

    it('shows total pooled ether as the protocol TVL, with the report time', () => {
      expect(full.kpi.tvl).toBe(2_385_073);
      expect(full.kpi.tvlAsOf).toBe(1_796_558_604);
    });

    it('clamps "other" at zero when the modules exceed the pool', () => {
      const result = overviewFromSuperapp(
        HOODI,
        modules,
        statistics,
        apiProtocol({ totalPooledEther: wei(1000) }),
      );
      expect(result.stake?.tvl?.other).toBe(0);
    });

    it('has no TVL from a backend that does not serve it', () => {
      const result = overviewFromSuperapp(
        HOODI,
        modules,
        statistics,
        apiProtocol({
          totalPooledEther: undefined,
          oracleReport: undefined,
          modules: [
            { moduleId: 1, activeStake: wei(76_288) },
            { moduleId: 6, activeStake: wei(135_246) },
          ],
        }),
      );
      expect(result.kpi.tvl).toBeNull();
      expect(result.kpi.tvlAsOf).toBeNull();
      expect(result.stake?.tvl).toBeNull();
      // active stake and the limits base do not depend on TVL
      expect(result.stake?.protocolStake).toBe(2_324_907);
    });

    it('drops the chart when a shown module has no TVL', () => {
      const result = overviewFromSuperapp(
        HOODI,
        modules,
        statistics,
        apiProtocol({
          modules: [
            { moduleId: 1, activeStake: wei(76_288), tvl: wei(76_233) },
            { moduleId: 6, activeStake: wei(135_246), tvl: null },
          ],
        }),
      );
      expect(result.stake?.tvl).toBeNull();
      expect(result.kpi.tvl).toBe(2_385_073);
    });

    it.each([
      [null, null],
      [3, null], // Sandbox: the UI cannot show it
      [6, 'csm-0x02'],
    ])('next deposit module id %s → %s', (nextDepositModuleId, expected) => {
      const result = overviewFromSuperapp(
        HOODI,
        modules,
        statistics,
        apiProtocol({ nextDepositModuleId }),
      );
      expect(result.stake?.nextDepositModule).toBe(expected);
    });

    it('has no active stake for a module without a row', () => {
      const result = overviewFromSuperapp(
        HOODI,
        modules,
        statistics,
        apiProtocol({ modules: [{ moduleId: 1, activeStake: wei(10) }] }),
      );
      expect(
        result.modules.find((row) => row.module === 'csm-0x02')?.activeStake,
      ).toBeNull();
    });

    it('keeps the KAPI figures equal with and without the protocol figures', () => {
      expect(full.kpi.activeOperators).toBe(result.kpi.activeOperators);
      expect(full.general.availableCapacity.keys).toBe(
        result.general.availableCapacity.keys,
      );
      expect(result.kpi.tvl).toBeNull();
    });

    it('adds 0x02 top-ups to the capacity once active stake is known', () => {
      // csm-0x02: 96 × 2048 − 135,246 = 61,362 top-up, + 1 × 2048 depositable
      expect(
        full.modules.find((row) => row.module === 'csm-0x02')
          ?.availableCapacity,
      ).toBe(61_362 + 2048);
      expect(full.general.availableCapacity).toEqual({
        keys: 8,
        eth: 224 + 2048 + 61_362,
        isLowerBound: false,
      });
    });
  });
});
