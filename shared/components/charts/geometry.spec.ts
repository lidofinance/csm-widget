import {
  donutArcs,
  linearScale,
  sparklinePaths,
  withGaps,
  type SeriesPoint,
} from './geometry';

const DAY = 24 * 60 * 60;
const day = (n: number, value: number): SeriesPoint => ({
  timestamp: 1_700_000_000 + n * DAY,
  value,
});
const box = { width: 100, height: 50, padTop: 0, padBottom: 0 };

describe('linearScale', () => {
  it('maps the domain onto the range, inverted ranges included', () => {
    const y = linearScale([10, 20], [50, 0]);
    expect(y(10)).toBe(50);
    expect(y(15)).toBe(25);
    expect(y(20)).toBe(0);
  });

  it('puts a flat domain in the middle', () => {
    expect(linearScale([5, 5], [0, 100])(5)).toBe(50);
  });
});

describe('withGaps', () => {
  it('sorts the points and breaks where a UTC day is missing', () => {
    const points = [day(3, 3), day(0, 0), day(1, 1)];
    expect(withGaps(points)).toEqual([day(0, 0), day(1, 1), null, day(3, 3)]);
  });

  it('keeps consecutive days joined', () => {
    expect(withGaps([day(0, 0), day(1, 1)])).not.toContain(null);
  });

  it('keeps two present days joined however far apart in the day', () => {
    // Hoodi: 05:01 on one day, 21:01 on the next — a 40 h step, no missing day
    const midnight = 20_000 * DAY;
    const points = [
      { timestamp: midnight + 5 * 3600 + 60, value: 1 },
      { timestamp: midnight + DAY + 21 * 3600 + 60, value: 2 },
    ];
    expect(withGaps(points)).not.toContain(null);
  });
});

describe('sparklinePaths', () => {
  it('needs at least two points', () => {
    expect(sparklinePaths([], box)).toBeNull();
    expect(sparklinePaths([day(0, 1)], box)).toBeNull();
  });

  it('spans the width, min at the bottom and max at the top', () => {
    const paths = sparklinePaths([day(0, 10), day(1, 20)], box);
    expect(paths?.line).toBe('M0,50L100,0');
    // the area closes along the bottom edge
    expect(paths?.area).toBe('M0,50L100,0L100,50L0,50Z');
    expect(paths?.gaps).toBeNull();
  });

  it('keeps the padding free', () => {
    const paths = sparklinePaths([day(0, 10), day(1, 20)], {
      ...box,
      padTop: 0.1,
      padBottom: 0.2,
    });
    expect(paths?.line).toBe('M0,40L100,5');
  });

  it('joins a missing day by default', () => {
    const paths = sparklinePaths(
      [day(3, 10), day(0, 10), day(1, 20), day(4, 20)],
      box,
    );
    // one segment through the sorted points, no dashed joins
    expect(paths?.line).toBe('M0,50L25,0L75,50L100,0');
    expect(paths?.gaps).toBeNull();
  });

  it('with showGaps, draws a missing day as a break, not a value', () => {
    const paths = sparklinePaths(
      [day(0, 10), day(1, 20), day(3, 10), day(4, 20)],
      box,
      { showGaps: true },
    );
    // two separate segments: two move-to commands
    expect(paths?.line.match(/M/g)).toHaveLength(2);
    // one dashed join from day 1 to day 3; the fill stays one shape
    expect(paths?.gaps).toBe('M25,0L75,50');
    expect(paths?.area.match(/M/g)).toHaveLength(1);
  });

  it('keeps a day between two gaps as its own zero-length segment', () => {
    const paths = sparklinePaths([day(0, 10), day(2, 20), day(4, 10)], box, {
      showGaps: true,
    });
    // three segments, the middle one a single point
    expect(paths?.line).toBe('M0,50ZM50,0ZM100,50Z');
    expect(paths?.gaps).toBe('M0,50L50,0M50,0L100,50');
  });

  it('draws a flat series across the middle', () => {
    const paths = sparklinePaths([day(0, 7), day(1, 7)], box);
    expect(paths?.line).toBe('M0,25L100,25');
  });
});

describe('donutArcs', () => {
  const ring = { outerRadius: 128, innerRadius: 90, cornerRadius: 4 };

  it('keeps the given order and drops empty slices', () => {
    const arcs = donutArcs(
      [
        { key: 'a', value: 1, color: 'red' },
        { key: 'b', value: 0, color: 'green' },
        { key: 'c', value: 3, color: 'blue' },
      ],
      ring,
    );
    expect(arcs.map(({ key, color }) => [key, color])).toEqual([
      ['a', 'red'],
      ['c', 'blue'],
    ]);
    expect(arcs.every(({ path }) => path.startsWith('M'))).toBe(true);
  });

  it('draws nothing when every slice is empty', () => {
    expect(donutArcs([{ key: 'a', value: 0, color: 'red' }], ring)).toEqual([]);
  });
});
