import { FC, useId, useMemo } from 'react';
import { sparklinePaths, type SeriesPoint } from './geometry';
import styles from './charts.module.css';

// Figma "Total volume" card: 2 px line, the area fading from 30 % to 0
const VIEW_WIDTH = 1000;
const PAD_TOP = 0.1;
const PAD_BOTTOM = 0.25;

type AreaSparklineProps = {
  points: readonly SeriesPoint[];
  /** What the chart shows, read by screen readers, e.g. "TVL from … to …" */
  label: string;
  height: number;
  color?: string;
  /**
   * Break the line where a day has no data, with a dashed join across the
   * break. Off by default: the line joins the reported points.
   */
  showGaps?: boolean;
};

/**
 * A trend line with a filled area, no axes. Stretches to the container
 * width; the stroke keeps its width. With `showGaps`, a day without data
 * is a dashed join, not a value.
 * Renders nothing for fewer than two points.
 */
export const AreaSparkline: FC<AreaSparklineProps> = ({
  points,
  label,
  height,
  color = '#0085ff',
  showGaps = false,
}) => {
  // useId gives ":r0:" in React 18; colons break url(#…)
  const gradientId = `sparkline-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const paths = useMemo(
    () =>
      sparklinePaths(
        points,
        {
          width: VIEW_WIDTH,
          height,
          padTop: PAD_TOP,
          padBottom: PAD_BOTTOM,
        },
        { showGaps },
      ),
    [points, height, showGaps],
  );
  if (!paths) return null;

  return (
    <svg
      className={styles.sparkline}
      role="img"
      aria-label={label}
      viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
      preserveAspectRatio="none"
      height={height}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.3} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={paths.area} fill={`url(#${gradientId})`} />
      {paths.gaps && (
        <path
          d={paths.gaps}
          fill="none"
          stroke={color}
          strokeWidth={1}
          strokeDasharray="3 3"
          vectorEffect="non-scaling-stroke"
        />
      )}
      <path
        d={paths.line}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        // A day between two gaps is a zero-length segment: a round cap draws it
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};
