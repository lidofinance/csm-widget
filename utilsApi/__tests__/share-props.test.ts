import type {
  OperatorStats,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import { buildShareMeta } from 'features/wrapped-2026/logic/share-meta';
import { WRAPPED_2026_OG_BASE } from 'consts/wrapped';
import { findScenario } from 'mock/wrapped-2026/scenarios';
import { buildShareToken } from '../wrapped-2026/share-token';
import { buildShareProps } from '../wrapped-2026/share-props';

const op = findScenario('full-ics').data.operator as OperatorStats;
const file: WrappedFile = {
  version: 1,
  year: 2026,
  generatedAt: '2026-12-22T00:00:00.000Z',
  frames: [],
  network: {
    ICS: { operators: 154, acceptanceRatePct: null },
    IDVTC: { operators: 12, acceptanceRatePct: 55 },
  },
  operators: { CSM: { '5': op }, CSM_02: { '7': op } },
};

const SIGNING_KEY = 'test-secret';
const HOST = 'https://csm.lido.fi';
const token = buildShareToken(SIGNING_KEY, 'CSM_02', '7');

describe('share page props', () => {
  it('builds props with meta and no operator id', () => {
    const props = buildShareProps(file, SIGNING_KEY, { token }, HOST);
    expect(props).toEqual({
      operator: op,
      meta: buildShareMeta(op, {
        host: HOST,
        token,
        ogBase: WRAPPED_2026_OG_BASE,
      }),
    });
    expect(Object.keys(props ?? {}).sort()).toEqual(['meta', 'operator']);
  });

  it.each([
    [{ token: 'A'.repeat(16) }, SIGNING_KEY],
    [{ token: 'short' }, SIGNING_KEY],
    [{ token }, undefined],
    [{ token }, 'other-secret'],
    [{ token: 'toString' }, SIGNING_KEY],
    [{}, SIGNING_KEY],
  ])('returns null for %o with secret %s', (params, secret) => {
    expect(buildShareProps(file, secret, params, HOST)).toBeNull();
  });
});
