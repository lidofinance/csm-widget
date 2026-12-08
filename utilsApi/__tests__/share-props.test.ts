import type {
  OperatorStats,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import { buildShareMeta } from 'features/wrapped-2026/logic/share-meta';
import { WRAPPED_2026_OG_BASE } from 'consts/wrapped';
import { findScenario } from 'mock/wrapped-2026/scenarios';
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

describe('share page props', () => {
  it('builds props with meta', () => {
    expect(
      buildShareProps(
        file,
        { module: 'csm_02', id: '7' },
        'https://csm.lido.fi',
      ),
    ).toEqual({
      module: 'CSM_02',
      id: '7',
      operator: op,
      meta: buildShareMeta(op, {
        host: 'https://csm.lido.fi',
        module: 'CSM_02',
        id: '7',
        ogBase: WRAPPED_2026_OG_BASE,
      }),
    });
  });

  it.each([
    [{ module: 'csm', id: '6' }],
    [{ module: 'cm', id: '5' }],
    [{ module: 'CSM', id: '5' }],
    [{ module: 'csm', id: 'toString' }],
    [{ module: 'csm' }],
    [{}],
  ])('returns null for %o', (params) => {
    expect(buildShareProps(file, params, 'https://csm.lido.fi')).toBeNull();
  });
});
