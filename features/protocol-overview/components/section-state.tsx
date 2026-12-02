import { Skeleton, Typography } from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import styles from '../overview.module.css';
import { NO_VALUE } from 'utils/formatters';

type SectionStateProps<T> = {
  data: T | undefined;
  isPending: boolean;
  /** Skeleton height while loading */
  height: number;
  children: (data: T) => ReactNode;
};

// One loading / unavailable shape for every block of the overview
export const SectionState = <T,>({
  data,
  isPending,
  height,
  children,
}: SectionStateProps<T>) => {
  if (isPending) return <Skeleton variant="block" style={{ height }} />;
  if (data === undefined) return <DataUnavailable height={height} />;
  return <>{children(data)}</>;
};

export const DataUnavailable: FC<{ height?: number }> = ({ height }) => (
  <div className={styles.unavailable} style={{ minHeight: height }}>
    <Typography variant="body" color="secondary">
      Data is temporarily unavailable
    </Typography>
  </div>
);

export const ValueSkeleton: FC = () => (
  <Skeleton variant="text" className={styles.valueSkeleton} />
);

type QueryState<T> = { data: T | undefined; isPending: boolean };

/** One stat value: a skeleton while loading, a dash when unavailable */
export const renderValue = <T,>(
  { data, isPending }: QueryState<T>,
  render: (data: T) => ReactNode,
): ReactNode =>
  isPending ? <ValueSkeleton /> : data === undefined ? NO_VALUE : render(data);
