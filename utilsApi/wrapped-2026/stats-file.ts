import type {
  OperatorStats,
  WrappedFile,
  WrappedModule,
} from 'features/wrapped-2026/data/types';
import stats from './stats.json';

export const wrappedStats = stats as unknown as WrappedFile;

export const findOperator = (
  file: WrappedFile,
  module: WrappedModule,
  id: string,
): OperatorStats | null => {
  const byId = file.operators[module];
  return Object.hasOwn(byId, id) ? byId[id] : null;
};
