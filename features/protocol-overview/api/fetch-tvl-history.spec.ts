import * as api from 'modules/superapp-api';
import { wei } from 'modules/superapp-api/fixtures';

import { fetchTvlHistory, tvlHistoryWindow } from './fetch-tvl-history';

const mockConfig = vi.hoisted(() => ({ defaultChain: 560048 }));
vi.mock('config', () => ({ config: mockConfig }));

vi.mock('modules/superapp-api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('modules/superapp-api')>()),
  getProtocolTvlHistory: vi.fn(),
  getModuleTvlHistory: vi.fn(),
}));

const NOW_MS = 1_797_000_000_000;
const WINDOW = { from: 1_797_000_000 - 365 * 86_400, to: 1_797_000_000 };
const body = {
  ...WINDOW,
  points: [
    { timestamp: 1, tvl: wei(2) },
    { timestamp: 2, tvl: wei(3) },
  ],
};

afterEach(() => {
  vi.clearAllMocks();
});

describe('tvlHistoryWindow', () => {
  it('is the last 365 days in unix seconds', () => {
    expect(tvlHistoryWindow(NOW_MS + 999)).toEqual(WINDOW);
  });
});

describe('fetchTvlHistory', () => {
  it('reads the protocol series and converts wei to ETH', async () => {
    vi.mocked(api.getProtocolTvlHistory).mockResolvedValue(body);
    await expect(fetchTvlHistory(undefined, NOW_MS)).resolves.toEqual([
      { timestamp: 1, value: 2 },
      { timestamp: 2, value: 3 },
    ]);
    expect(api.getProtocolTvlHistory).toHaveBeenCalledWith(WINDOW);
  });

  it('orders the points oldest first', async () => {
    vi.mocked(api.getProtocolTvlHistory).mockResolvedValue({
      ...body,
      points: [...body.points].reverse(),
    });
    const series = await fetchTvlHistory(undefined, NOW_MS);
    expect(series.map((p) => p.timestamp)).toEqual([1, 2]);
  });

  it('reads a module by its id on the chain (Hoodi CSM is 4)', async () => {
    vi.mocked(api.getModuleTvlHistory).mockResolvedValue(body);
    await fetchTvlHistory('csm', NOW_MS);
    expect(api.getModuleTvlHistory).toHaveBeenCalledWith(4, WINDOW);
  });

  it('fails, without a request, for a module the chain does not have', async () => {
    mockConfig.defaultChain = 999;
    try {
      await expect(fetchTvlHistory('csm', NOW_MS)).rejects.toMatchObject({
        code: api.SUPERAPP_ERROR_CODES.moduleNotFound,
      });
      expect(api.getModuleTvlHistory).not.toHaveBeenCalled();
    } finally {
      mockConfig.defaultChain = 560048;
    }
  });
});
