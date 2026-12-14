import { arc, area, line, pie } from 'd3-shape';

export type SeriesPoint = {
  /** Unix seconds */
  timestamp: number;
  value: number;
};

const DAY_SECONDS = 24 * 60 * 60;

/** UTC calendar day of a unix time */
const utcDay = (timestamp: number) => Math.floor(timestamp / DAY_SECONDS);

/** Maps `[d0, d1]` onto `[r0, r1]`; a zero-width domain maps to the middle */
export const linearScale =
  ([d0, d1]: [number, number], [r0, r1]: [number, number]) =>
  (value: number) =>
    d0 === d1 ? (r0 + r1) / 2 : r0 + ((value - d0) / (d1 - d0)) * (r1 - r0);

/**
 * Sorted points with `null` where a UTC calendar day is missing. Not a fixed
 * step: a daily point is the last report of its day, and its time of day
 * moves, so two present days can be up to ~40 hours apart.
 */
export const withGaps = (
  points: readonly SeriesPoint[],
): (SeriesPoint | null)[] => {
  const sorted = [...points].sort((a, b) => a.timestamp - b.timestamp);
  return sorted.flatMap((point, i) =>
    i > 0 && utcDay(point.timestamp) - utcDay(sorted[i - 1].timestamp) > 1
      ? [null, point]
      : [point],
  );
};

export type SparklineBox = {
  width: number;
  height: number;
  /** Share of the height kept free above the maximum */
  padTop: number;
  /** Share of the height kept free below the minimum */
  padBottom: number;
};

export type SparklineGaps = {
  /** Break the line where a UTC day has no point; off by default */
  showGaps?: boolean;
};

export type SparklinePaths = {
  /** The reported values; with `showGaps`, breaks where a day has no report */
  line: string;
  /** Dashed joins across those breaks, `null` without breaks */
  gaps: string | null;
  /** The fill under the line, continuous */
  area: string;
};

/**
 * SVG paths of an area sparkline: x by time across the whole width, y from
 * the series minimum to its maximum. `null` for fewer than two points.
 */
export const sparklinePaths = (
  points: readonly SeriesPoint[],
  { width, height, padTop, padBottom }: SparklineBox,
  { showGaps = false }: SparklineGaps = {},
): SparklinePaths | null => {
  if (points.length < 2) return null;
  // Without gaps the points are only sorted, and the line joins them all
  const series = showGaps
    ? withGaps(points)
    : [...points].sort((a, b) => a.timestamp - b.timestamp);
  const defined = series.filter((p): p is SeriesPoint => p !== null);
  const values = defined.map((p) => p.value);
  const x = linearScale(
    [defined[0].timestamp, defined[defined.length - 1].timestamp],
    [0, width],
  );
  const y = linearScale(
    [Math.min(...values), Math.max(...values)],
    [height * (1 - padBottom), height * padTop],
  );
  const isDefined = (p: SeriesPoint | null): p is SeriesPoint => p !== null;
  const toX = (p: SeriesPoint | null) => x((p as SeriesPoint).timestamp);
  const toY = (p: SeriesPoint | null) => y((p as SeriesPoint).value);

  const linePath = line<SeriesPoint | null>().defined(isDefined).x(toX).y(toY)(
    series,
  );
  const areaPath = area<SeriesPoint>().x(toX).y0(height).y1(toY)(defined);
  const gapPaths = series
    .map((p, i) =>
      p === null
        ? `M${toX(series[i - 1])},${toY(series[i - 1])}L${toX(series[i + 1])},${toY(series[i + 1])}`
        : '',
    )
    .join('');
  return linePath && areaPath
    ? { line: linePath, gaps: gapPaths || null, area: areaPath }
    : null;
};

export type DonutSlice = { key: string; value: number; color: string };

export type DonutRing = {
  outerRadius: number;
  innerRadius: number;
  cornerRadius: number;
};

/** Arc paths of a donut, clockwise from 12 o'clock in the given order */
export const donutArcs = (
  slices: readonly DonutSlice[],
  { outerRadius, innerRadius, cornerRadius }: DonutRing,
) => {
  const arcs = pie<DonutSlice>()
    .sort(null)
    .value((slice) => Math.max(slice.value, 0))(
    slices.filter((slice) => slice.value > 0),
  );
  const path = arc<(typeof arcs)[number]>()
    .outerRadius(outerRadius)
    .innerRadius(innerRadius)
    .cornerRadius(cornerRadius);
  return arcs.map((a) => ({
    key: a.data.key,
    color: a.data.color,
    path: path(a) ?? '',
  }));
};
