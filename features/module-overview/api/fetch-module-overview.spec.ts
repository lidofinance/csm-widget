import { CHAINS } from '@lidofinance/lido-ethereum-sdk';
import * as api from 'modules/superapp-api';
import { apiModule, apiStats } from 'modules/superapp-api/fixtures';

import { QUEUE_UNAVAILABLE } from '../types';
import { fetchModuleOverview } from './fetch-module-overview';

vi.mock('config', () => ({ config: { defaultChain: 560048 } }));

vi.mock('modules/superapp-api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('modules/superapp-api')>()),
  getModules: vi.fn(),
  getModulesStatistics: vi.fn(),
  getProtocolStatisticsOrNull: vi.fn(),
  getModuleQueueOrNull: vi.fn(),
  assertSuperappChain: vi.fn(),
}));

// Hoodi: CSM is module 4, curated v1 is module 1
const CSM = 4;
const CURATED_V1 = 1;

beforeEach(() => {
  expect(CHAINS.Hoodi).toBe(560048);
  vi.mocked(api.getModules).mockResolvedValue({
    data: [apiModule({ id: CSM }), apiModule({ id: CURATED_V1 })],
  } as Awaited<ReturnType<typeof api.getModules>>);
  vi.mocked(api.getModulesStatistics).mockResolvedValue({
    data: [
      { moduleId: CSM, stats: apiStats() },
      { moduleId: CURATED_V1, stats: apiStats() },
    ],
  } as Awaited<ReturnType<typeof api.getModulesStatistics>>);
  vi.mocked(api.getProtocolStatisticsOrNull).mockResolvedValue(null);
  vi.mocked(api.assertSuperappChain).mockResolvedValue(undefined);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('fetchModuleOverview', () => {
  it('marks the next operator unavailable and keeps the counter total when the queue route fails', async () => {
    vi.mocked(api.getModuleQueueOrNull).mockResolvedValue(null);
    const result = await fetchModuleOverview('csm');
    expect(api.getModuleQueueOrNull).toHaveBeenCalledWith(CSM);
    expect(result.stake.nextOperator).toBe(QUEUE_UNAVAILABLE);
    expect(result.depositQueue).toEqual({ keys: 7, eth: 224, history: [] });
  });

  it('reads the queue route for a module with the block', async () => {
    vi.mocked(api.getModuleQueueOrNull).mockResolvedValue({
      moduleId: CSM,
      nextOperator: { operatorIndex: '39', name: null },
      depositQueue: { keys: '1', eth: '32000000000000000000' },
      block: { number: 1, hash: '0x1', timestamp: 2 },
      sampledAt: '2026-12-10T00:00:00Z',
    });
    const result = await fetchModuleOverview('csm');
    expect(result.stake.nextOperator).toEqual({ id: 39, name: null });
    expect(result.depositQueue).toEqual({ keys: 1, eth: 32, history: [] });
  });

  it('does not request the queue for a module without the block', async () => {
    const result = await fetchModuleOverview('curated-v1');
    expect(api.getModuleQueueOrNull).not.toHaveBeenCalled();
    expect(result.stake.nextOperator).toBeNull();
  });
});
