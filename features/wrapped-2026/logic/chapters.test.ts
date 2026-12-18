import type { OperatorStats, WrappedApiResponse } from '../data/types';
import { findScenario } from 'mock/wrapped-2026/scenarios';
import { buildChapters, topBucket } from './chapters';

const full = findScenario('full-ics').data;
const withOp = (patch: Partial<OperatorStats>): WrappedApiResponse => ({
  network: full.network,
  shareToken: full.shareToken,
  operator: { ...(full.operator as OperatorStats), ...patch },
});

describe('topBucket', () => {
  it.each([
    [0, 5],
    [1, 5],
    [1.5, 5],
    [5, 5],
    [5.01, 10],
    [9.99, 10],
    [10, 10],
    [25, 25],
    [25.01, null],
    [80, null],
    [null, null],
  ])('%s -> %s', (p, b) => {
    expect(topBucket(p)).toBe(b);
  });
});

describe('buildChapters', () => {
  it('full ICS operator gets all 11 chapters in order', () => {
    expect(buildChapters(full)).toEqual([
      'cover',
      'time',
      'keys',
      'blocks',
      'eth',
      'performance',
      'top',
      'journey',
      'type',
      'identity',
      'collectible',
    ]);
  });

  it('full IDVTC operator gets the type chapter too', () => {
    expect(buildChapters(findScenario('idvtc').data)).toContain('type');
  });

  it('absent operator gets cover + no-data', () => {
    expect(
      buildChapters({
        network: full.network,
        operator: null,
        shareToken: null,
      }),
    ).toEqual(['cover', 'no-data']);
  });

  it('hides eth for zero rewards but keeps it for dust', () => {
    expect(buildChapters(withOp({ rewardsWei: '0' }))).not.toContain('eth');
    expect(buildChapters(withOp({ rewardsWei: '1' }))).toContain('eth');
  });

  it('hides journey when queueDays is 0 or null and strikes is 0', () => {
    expect(buildChapters(withOp({ queueDays: 0, strikes: 0 }))).not.toContain(
      'journey',
    );
    expect(
      buildChapters(withOp({ queueDays: null, strikes: 0 })),
    ).not.toContain('journey');
    expect(buildChapters(withOp({ queueDays: null, strikes: 2 }))).toContain(
      'journey',
    );
  });

  it('keeps performance when bestMonth is null (CSM_02 one frame)', () => {
    expect(buildChapters(withOp({ bestMonth: null }))).toContain('performance');
    expect(buildChapters(findScenario('csm02-one-frame').data)).toEqual([
      'cover',
      'time',
      'keys',
      'eth',
      'performance',
      'identity',
      'collectible',
    ]);
    expect(buildChapters(withOp({ avgPerformanceBp: null }))).not.toContain(
      'performance',
    );
  });

  it('hides top for percentile above 25 or unranked', () => {
    expect(
      buildChapters(withOp({ performancePercentile: 25.01 })),
    ).not.toContain('top');
    expect(
      buildChapters(withOp({ performancePercentile: null })),
    ).not.toContain('top');
  });

  it('hides type when the operator has no type', () => {
    expect(buildChapters(withOp({ operatorType: null }))).not.toContain('type');
  });

  it.each([null, 0])('hides type when its network count is %s', (operators) => {
    const network = {
      ...full.network,
      ICS: { operators, acceptanceRatePct: 40 },
    };
    expect(buildChapters({ ...full, network })).not.toContain('type');
  });

  it('reads the count of the operator’s own type', () => {
    const network = {
      ...full.network,
      ICS: { operators: null, acceptanceRatePct: null },
    };
    expect(buildChapters({ ...findScenario('idvtc').data, network })).toContain(
      'type',
    );
  });

  it('minimal operator still gets cover, identity and collectible', () => {
    expect(
      buildChapters(
        withOp({
          activeDays: 0,
          keysUploaded: 1,
          blocksProposed: 0,
          rewardsWei: '0',
          avgPerformanceBp: null,
          performancePercentile: null,
          queueDays: null,
          strikes: 0,
          operatorType: null,
        }),
      ),
    ).toEqual(['cover', 'keys', 'identity', 'collectible']);
  });
});
