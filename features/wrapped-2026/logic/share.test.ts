import { findScenario } from 'mock/wrapped-2026/scenarios';
import { TYPE_COPY } from '../copy';
import type { OperatorStats } from '../data/types';
import {
  buildCardFileName,
  buildShareUrl,
  buildTweetText,
  buildTweetUrl,
  parseShareParams,
} from './share';

const op = findScenario('full-ics').data.operator as OperatorStats;

describe('share helpers', () => {
  it('buildShareUrl points at the public share page', () => {
    expect(buildShareUrl('https://csm.lido.fi', 'CSM_02', '7')).toBe(
      'https://csm.lido.fi/wrapped-2026/share?module=CSM_02&id=7',
    );
  });

  it('buildTweetUrl encodes text and url', () => {
    expect(buildTweetUrl('a b&c', 'https://x.y/?a=1&b=2')).toBe(
      'https://x.com/intent/tweet?text=a%20b%26c&url=https%3A%2F%2Fx.y%2F%3Fa%3D1%26b%3D2',
    );
  });

  it('buildTweetText names the identity and up to 3 stats', () => {
    expect(buildTweetText(op)).toBe(
      'My 2026 @LidoFinance CSM Wrapped: Proof of Cool. 259 days validated, 0.0141 ETH earned, 97.55% avg. performance',
    );
  });

  it('buildTweetText skips zero stats and pluralizes', () => {
    expect(
      buildTweetText({
        ...op,
        activeDays: 0,
        rewardsWei: '0',
        avgPerformanceBp: null,
        blocksProposed: 0,
        keysUploaded: 1,
      }),
    ).toBe('My 2026 @LidoFinance CSM Wrapped: Proof of Cool. 1 key uploaded');
    expect(
      buildTweetText({
        ...op,
        activeDays: 1,
        rewardsWei: '0',
        avgPerformanceBp: null,
        blocksProposed: 1,
      }),
    ).toBe(
      'My 2026 @LidoFinance CSM Wrapped: Proof of Cool. 1 day validated, 1 block proposed, 3 keys uploaded',
    );
  });

  it('buildTweetText does not depend on operator type', () => {
    expect(buildTweetText({ ...op, operatorType: 'IDVTC' })).toBe(
      buildTweetText(op),
    );
    expect(buildTweetText({ ...op, operatorType: null })).toBe(
      buildTweetText(op),
    );
  });

  it('IDVTC type copy shares the ICS title and rate label, with its own operators label', () => {
    expect(TYPE_COPY.IDVTC).toEqual({
      ...TYPE_COPY.ICS,
      operatorsLabel: 'operators received IDVTC',
    });
  });

  it('buildCardFileName is lowercase', () => {
    expect(buildCardFileName('CSM_02', '7')).toBe(
      'csm-wrapped-2026-csm_02-7.png',
    );
  });

  it.each([
    [
      { module: 'CSM', id: '5' },
      { module: 'CSM', id: '5' },
    ],
    [
      { module: 'CSM_02', id: '0' },
      { module: 'CSM_02', id: '0' },
    ],
    [{ module: 'CM', id: '5' }, null],
    [{ module: 'CSM', id: '-1' }, null],
    [{ module: 'CSM', id: '1e3' }, null],
    [{ module: 'CSM' }, null],
    [{}, null],
    [{ module: 'cm', id: '-1' }, null],
    [{ module: 'CSM', id: ['5'] }, null],
  ])('parseShareParams(%o)', (query, expected) => {
    expect(parseShareParams(query)).toEqual(expected);
  });
});
