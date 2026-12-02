import { FC } from 'react';
import styles from '../overview.module.css';

// Stand-in until lido-app-ui ships chart components (Donut, AreaChart, WorldMap)
export const ChartPlaceholder: FC<{ label: string; height: number }> = ({
  label,
  height,
}) => (
  <div
    className={styles.chartPlaceholder}
    style={{ height }}
    role="img"
    aria-label={label}
  >
    {label}
  </div>
);
