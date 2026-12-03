import { isSameOperator } from './is-same-operator';
import { ModuleNodeOperator } from './types';

export const appendModuleOperator = (
  list: ModuleNodeOperator[],
  value: ModuleNodeOperator,
): ModuleNodeOperator[] => {
  const index = list.findIndex((item) => isSameOperator(item, value));
  if (index === -1) return [...list, value];
  return list.with(index, value);
};
