import {
  isSameOperator,
  OperatorRef,
  useOperatorSelection,
  useNodeOperator,
} from 'modules/web3';

export const useNeedsOperatorSwitch = (operator: OperatorRef) => {
  const { nodeOperator } = useNodeOperator();
  const { operators: list } = useOperatorSelection();

  const isActive = isSameOperator(operator, nodeOperator);
  const isAvailable = list?.some((item) => isSameOperator(operator, item));

  return !(isActive || !isAvailable);
};
