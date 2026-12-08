import type {
  OperatorStats,
  WrappedModule,
  WrappedNetwork,
} from '../data/types';

export type ChapterProps = {
  network: WrappedNetwork;
  operator: OperatorStats;
  module: WrappedModule;
  id: string;
};
