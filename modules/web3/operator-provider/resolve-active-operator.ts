import { isSameOperator } from './is-same-operator';
import type {
  CachedOperatorRef,
  ModuleNodeOperator,
  OperatorRef,
} from './types';

export const resolveActiveOperator = (
  list: ModuleNodeOperator[] | undefined,
  cachedRef: CachedOperatorRef | undefined,
  active: OperatorRef | undefined,
): {
  operator: ModuleNodeOperator | undefined;
  needsSelection: boolean;
} => {
  const fromActive =
    active && list?.find((item) => isSameOperator(item, active));
  if (fromActive) return { operator: fromActive, needsSelection: false };

  const cached: OperatorRef | undefined = cachedRef && {
    nodeOperatorId: cachedRef.id,
    module: cachedRef.module,
  };
  const fromCache =
    cached && list?.find((item) => isSameOperator(item, cached));
  if (fromCache) return { operator: fromCache, needsSelection: false };

  if (list?.length === 1) return { operator: list[0], needsSelection: false };

  return { operator: undefined, needsSelection: !!list?.length };
};
