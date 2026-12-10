import {
  EmptyState,
  Skeleton,
  Typography,
  VisuallyHidden,
} from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import styles from '../overview.module.css';
import { NO_VALUE } from 'utils/formatters';

type SectionStateProps<T> = {
  /** `undefined` while loading or after a failure; `null` when there is no source yet */
  data: T | null | undefined;
  isPending: boolean;
  /** Skeleton height while loading */
  height: number;
  children: (data: T) => ReactNode;
};

// One loading / unavailable / not-yet-available shape for every block of the overview
export const SectionState = <T,>({
  data,
  isPending,
  height,
  children,
}: SectionStateProps<T>) => {
  if (isPending) return <Skeleton variant="block" style={{ height }} />;
  if (data === undefined) return <DataUnavailable height={height} />;
  if (data === null) return <ComingSoon height={height} />;
  return <>{children(data)}</>;
};

/** The request failed; the page banner says why and offers a retry */
export const DataUnavailable: FC<{ height?: number }> = ({ height }) => (
  <div className={styles.unavailable} style={{ minHeight: height }}>
    <Typography variant="body" color="secondary">
      Data is temporarily unavailable
    </Typography>
  </div>
);

/** A block whose data has no source in the API yet */
export const ComingSoon: FC<{ height?: number }> = ({ height }) => (
  <div className={styles.unavailable} style={{ minHeight: height }}>
    <EmptyState
      title="Coming soon"
      description="This data is not available yet"
    />
  </div>
);

export const ValueSkeleton: FC = () => (
  <Skeleton variant="text" className={styles.valueSkeleton} />
);

/** A value with no source in the API yet */
export const NotAvailable: FC = () => (
  <span>
    <span aria-hidden>{NO_VALUE}</span>
    <VisuallyHidden>Not available yet</VisuallyHidden>
  </span>
);

/** A module that has no such figure by design, e.g. no bond in Curated v1 */
export const NotApplicable: FC<{ reason: string }> = ({ reason }) => (
  <span>
    <span aria-hidden>{NO_VALUE}</span>
    <VisuallyHidden>{reason}</VisuallyHidden>
  </span>
);

/** Renders a value, or "not available yet" when it is `null` */
export const orNotAvailable = <T,>(
  value: T | null,
  render: (value: T) => ReactNode,
): ReactNode => (value === null ? <NotAvailable /> : render(value));

type QueryState<T> = { data: T | undefined; isPending: boolean };

/** One stat value: a skeleton while loading, a dash when unavailable */
export const renderValue = <T,>(
  { data, isPending }: QueryState<T>,
  render: (data: T) => ReactNode,
): ReactNode =>
  isPending ? <ValueSkeleton /> : data === undefined ? NO_VALUE : render(data);
