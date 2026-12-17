import type { OperatorStats, WrappedNetwork } from '../data/types';

export type ChapterProps = {
  network: WrappedNetwork;
  operator: OperatorStats;
  shareToken: string | null;
};
