import { Skeleton } from '@lidofinance/lido-app-ui';
import { FC, PropsWithChildren, ReactNode } from 'react';
import { EmptyValue } from '../empty-value';
import s from './value-with-loader.module.css';

type ValueWithLoaderProps = {
  isLoading: boolean;
  /** Shown when there is nothing to show after loading; "Data unavailable" by default */
  empty?: ReactNode;
  /** Replaces the default one-line skeleton */
  loader?: ReactNode;
};

/**
 * One value in three states: a one-line skeleton while loading, `empty` when
 * `children` is null or undefined, the value otherwise. The approach follows
 * `InlineLoader` in staking-vault-widget.
 */
export const ValueWithLoader: FC<PropsWithChildren<ValueWithLoaderProps>> = ({
  isLoading,
  empty = <EmptyValue reason="unavailable" />,
  loader,
  children,
}) => {
  if (isLoading)
    return loader ?? <Skeleton variant="text" className={s.skeleton} />;
  if (children === null || children === undefined) return empty;
  return children;
};
