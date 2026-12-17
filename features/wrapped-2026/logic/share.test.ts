import { findScenario } from 'mock/wrapped-2026/scenarios';
import { TYPE_COPY } from '../copy';
import type { OperatorStats } from '../data/types';
import {
  buildCardFileName,
  buildShareUrl,
  buildTweetText,
  buildTweetUrl,
  parseModuleSlug,
  toModuleSlug,
} from './share';

const op = findScenario('full-ics').data.operator as OperatorStats;

describe('share helpers', () => {
  it('buildShareUrl points at the public share page', () => {
    expect(buildShareUrl('https://csm.lido.fi', 'AbC_-123AbC_-123')).toBe(
      'https://csm.lido.fi/wrapped-2026/share/AbC_-123AbC_-123',
    );
  });

  it.each([
    ['csm', 'CSM'],
    ['csm_02', 'CSM_02'],
    ['CSM', null],
    ['cm', null],
    ['', null],
    [undefined, null],
  ])('parseModuleSlug(%o)', (slug, expected) => {
    expect(parseModuleSlug(slug)).toBe(expected);
  });

  it('toModuleSlug round-trips', () => {
    expect(parseModuleSlug(toModuleSlug('CSM_02'))).toBe('CSM_02');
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
      operatorsLabel: 'operators received IDVTC this year',
    });
  });

  it('buildTweetUrl omits url when absent', () => {
    expect(buildTweetUrl('a b')).toBe('https://x.com/intent/tweet?text=a%20b');
  });

  it('buildCardFileName is the kebab-case identity, no operator id', () => {
    expect(buildCardFileName('PROOF_OF_COOL')).toBe(
      'csm-wrapped-2026-proof-of-cool.png',
    );
  });
});
