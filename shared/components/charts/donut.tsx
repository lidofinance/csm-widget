import { FC, ReactNode, useMemo } from 'react';
import { donutArcs, type DonutSlice } from './geometry';
import styles from './charts.module.css';

// Figma "Stake Distribution Card": a 256 px ring, 38 px thick, rounded ends
const RING_SHARE = 38 / 128;
const CORNER_RADIUS = 4;

type DonutProps = {
  slices: readonly DonutSlice[];
  size: number;
  /** Shown in the hole, e.g. the total */
  children?: ReactNode;
};

/**
 * A ring of slices in the given order, clockwise from 12 o'clock. The ring
 * is hidden from screen readers: pair it with a table of the same values.
 */
export const Donut: FC<DonutProps> = ({ slices, size, children }) => {
  const radius = size / 2;
  const arcs = useMemo(
    () =>
      donutArcs(slices, {
        outerRadius: radius,
        innerRadius: radius * (1 - RING_SHARE),
        cornerRadius: CORNER_RADIUS,
      }),
    [slices, radius],
  );

  return (
    <div className={styles.donut} style={{ width: size, height: size }}>
      <svg
        aria-hidden
        viewBox={`${-radius} ${-radius} ${size} ${size}`}
        width={size}
        height={size}
      >
        {arcs.length === 0 ? (
          <circle
            r={radius * (1 - RING_SHARE / 2)}
            fill="none"
            className={styles.donutEmpty}
            strokeWidth={radius * RING_SHARE}
          />
        ) : (
          arcs.map(({ key, color, path }) => (
            <path
              key={key}
              d={path}
              // a style, not the attribute: colours may be CSS variables
              style={{ fill: color }}
              className={styles.donutSlice}
            />
          ))
        )}
      </svg>
      {children != null && <div className={styles.donutCentre}>{children}</div>}
    </div>
  );
};
