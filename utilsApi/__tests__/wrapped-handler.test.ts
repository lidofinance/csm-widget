import type { NextApiRequest, NextApiResponse } from 'next';
import type {
  OperatorStats,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import { buildShareToken } from '../wrapped-2026/share-token';
import { createWrappedHandler } from '../wrapped-2026/wrapped-handler';

const OP = { activeDays: 10 } as OperatorStats;
const FILE: WrappedFile = {
  version: 1,
  year: 2026,
  generatedAt: '2026-12-22T00:00:00.000Z',
  frames: [],
  network: {
    ICS: { operators: 154, acceptanceRatePct: null },
    IDVTC: { operators: 12, acceptanceRatePct: 55 },
  },
  operators: { CSM: { '5': OP }, CSM_02: {} },
};

const SIGNING_KEY = 'test-secret';

const run = async (
  query: Record<string, unknown>,
  secret: string | null = SIGNING_KEY,
) => {
  const res = { status: vi.fn(() => res), json: vi.fn() };
  await createWrappedHandler(FILE, () => secret ?? undefined)(
    { query } as unknown as NextApiRequest,
    res as unknown as NextApiResponse,
  );
  return res;
};

describe('GET /api/wrapped handler', () => {
  it('returns network and operator for a known (module, id)', async () => {
    const res = await run({ module: 'CSM', id: '5' });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      network: FILE.network,
      operator: OP,
      shareToken: buildShareToken(SIGNING_KEY, 'CSM', '5'),
    });
  });

  it('normalizes leading zeros in id', async () => {
    const res = await run({ module: 'CSM', id: '005' });
    expect(res.json).toHaveBeenCalledWith({
      network: FILE.network,
      operator: OP,
      shareToken: buildShareToken(SIGNING_KEY, 'CSM', '5'),
    });
  });

  it('returns operator null for an unknown id', async () => {
    const res = await run({ module: 'CSM_02', id: '5' });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      network: FILE.network,
      operator: null,
      shareToken: null,
    });
  });

  it('returns shareToken null when the secret is missing', async () => {
    const res = await run({ module: 'CSM', id: '5' }, null);
    expect(res.json).toHaveBeenCalledWith({
      network: FILE.network,
      operator: OP,
      shareToken: null,
    });
  });

  it.each([
    [{ module: 'CM', id: '5' }],
    [{ module: 'csm', id: '5' }],
    [{ module: 'CSM', id: '-1' }],
    [{ module: 'CSM', id: '1e3' }],
    [{ module: 'CSM', id: '__proto__' }],
    [{ module: 'CSM', id: '1234567890' }],
    [{ module: 'CSM' }],
    [{ module: ['CSM', 'CSM'], id: '5' }],
  ])('rejects %o with 400', async (query) => {
    const res = await run(query);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid module or id' });
  });
});
