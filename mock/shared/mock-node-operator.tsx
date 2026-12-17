import { FC, PropsWithChildren, useMemo } from 'react';
import {
  ModuleNodeOperator,
  OperatorRef,
  OperatorSelectionContext,
  OperatorSelectionContextValue,
} from 'modules/web3';
import { ShowFlagsProvider } from 'shared/hooks';
import {
  NodeOperatorContext,
  type NodeOperatorContextValue,
} from 'modules/web3/operator-provider/node-operator-provider';

const noop = () => {};

type Props = PropsWithChildren<{
  nodeOperator: ModuleNodeOperator | undefined;
  operators?: ModuleNodeOperator[];
  switchNodeOperator?: (operator: OperatorRef) => void;
}>;

export const MockNodeOperator: FC<Props> = ({
  nodeOperator,
  operators,
  switchNodeOperator = noop,
  children,
}) => {
  const nodeOperatorValue = useMemo<NodeOperatorContextValue>(
    () => ({
      isPending: false,
      nodeOperator,
      activeModule: nodeOperator?.module,
    }),
    [nodeOperator],
  );

  const selectionValue = useMemo<OperatorSelectionContextValue>(
    () => ({
      needsSelection: false,
      isDiscovering: false,
      operators,
      dismissSelection: noop,
      requestSelection: noop,
      selectionFilter: undefined,
      switchNodeOperator,
    }),
    [switchNodeOperator, operators],
  );

  return (
    <NodeOperatorContext.Provider value={nodeOperatorValue}>
      <OperatorSelectionContext.Provider value={selectionValue}>
        <ShowFlagsProvider>{children}</ShowFlagsProvider>
      </OperatorSelectionContext.Provider>
    </NodeOperatorContext.Provider>
  );
};
