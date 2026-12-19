import type {
  OperatorStats,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import { buildShareMeta } from 'features/wrapped-2026/logic/share-meta';
import { WRAPPED_2026_OG_BASE } from 'consts/wrapped';
import { findScenario } from 'mock/wrapped-2026/scenarios';
import { buildShareProps } from '../wrapped-2026/share-props';
import { buildShareToken, toShareCard } from '../wrapped-2026/share-token';

const op = findScenario('full-ics').data.operator as OperatorStats;
const file = {
  operators: { CSM: { '5': op }, CSM_02: {} },
} as unknown as WrappedFile;

const HOST = 'https://csm.lido.fi';
const token = buildShareToken(op);

describe('share page props', () => {
  it('builds props with the card and meta only', () => {
    const props = buildShareProps(file, { token }, HOST);
    expect(props).toEqual({
      card: toShareCard(op),
      meta: buildShareMeta(toShareCard(op), {
        host: HOST,
        token,
        ogBase: WRAPPED_2026_OG_BASE,
      }),
    });
    expect(Object.keys(props ?? {}).sort()).toEqual(['card', 'meta']);
    expect(Object.keys(props?.card ?? {}).sort()).toEqual([
      'activeDays',
      'avgPerformanceBp',
      'blocksProposed',
      'identity',
      'keysUploaded',
      'operatorType',
      'rewardsWei',
    ]);
  });

  it.each([
    [{ token: 'AAAAAAAA' }],
    [{ token: 'short' }],
    [{ token: 'toString' }],
    [{}],
  ])('returns null for %o', (params) => {
    expect(buildShareProps(file, params, HOST)).toBeNull();
  });
});
