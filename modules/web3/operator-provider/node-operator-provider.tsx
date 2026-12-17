import { MODULE_NAME, NodeOperatorId } from '@lidofinance/lido-csm-sdk';
import {
  createContext,
  FC,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useConnectionEffect } from 'wagmi';
import invariant from 'tiny-invariant';
import { useDappStatus } from '../hooks';
import { isSameOperator } from './is-same-operator';
import { useActiveNodeOperator } from './use-active-node-operator';
import { useCachedId } from './use-cached-id';
import { useCachedNodeOperator } from './use-cached-node-operator';
import { useOperatorsQuery } from './use-operators-query';
import { ModuleNodeOperator, OperatorRef } from './types';

export type NodeOperatorContextValue = {
  isPending: boolean;
  nodeOperator: ModuleNodeOperator | undefined;
  activeModule: MODULE_NAME | undefined;
};

export type OperatorSelectionContextValue = {
  needsSelection: boolean;
  isDiscovering: boolean;
  operators: ModuleNodeOperator[] | undefined;
  dismissSelection: () => void;
  selectionFilter: MODULE_NAME[] | undefined;
  requestSelection: (modules?: MODULE_NAME[]) => void;
  switchNodeOperator: (operator: OperatorRef) => void;
};

type NodeOperatorDefinedContextValue = NodeOperatorContextValue & {
  nodeOperator: ModuleNodeOperator;
  activeModule: MODULE_NAME;
};

export const NodeOperatorContext =
  createContext<NodeOperatorContextValue | null>(null);

/** Chooser state, kept apart so its changes do not re-render identity readers. */
export const OperatorSelectionContext =
  createContext<OperatorSelectionContextValue | null>(null);

export const useOperatorSelection = (): OperatorSelectionContextValue => {
  const value = useContext(OperatorSelectionContext);
  invariant(
    value,
    'useOperatorSelection was used outside the OperatorSelectionContext provider',
  );
  return value;
};

export const useNodeOperator = <
  TDefined extends boolean = false,
>(): TDefined extends true
  ? NodeOperatorDefinedContextValue
  : NodeOperatorContextValue => {
  const value = useContext(NodeOperatorContext);
  invariant(
    value,
    'useNodeOperator was used outside the NodeOperatorContext provider',
  );
  return value as any;
};

export const useNodeOperatorId = <
  TDefined extends boolean = false,
>(): TDefined extends true ? NodeOperatorId : NodeOperatorId | undefined =>
  useNodeOperator().nodeOperator?.nodeOperatorId as any;

export const NodeOperatorProvider: FC<PropsWithChildren> = ({ children }) => {
  const [cachedRef, setCachedRef] = useCachedId();
  const placeholderData = useCachedNodeOperator(cachedRef, setCachedRef);
  const {
    data: list,
    isPending,
    isPlaceholderData,
  } = useOperatorsQuery(placeholderData);
  const {
    nodeOperator: active,
    setActive,
    needsSelection,
    selectionFilter,
    dismissSelection,
    requestSelection,
  } = useActiveNodeOperator(list, cachedRef, setCachedRef);
  const { isAccountActive } = useDappStatus();
  const [isBooting, setBooting] = useState(true);

  useConnectionEffect({
    onConnect: useCallback(({ isReconnected }: { isReconnected: boolean }) => {
      if (!isReconnected) setBooting(false);
    }, []),
  });

  useEffect(() => {
    if (isAccountActive && !isPending && !isPlaceholderData) setBooting(false);
  }, [isAccountActive, isPending, isPlaceholderData]);

  const isDiscovering =
    !isBooting && isAccountActive && isPending && !cachedRef;

  const switchNodeOperator = useCallback(
    ({ nodeOperatorId, module }: OperatorRef) => {
      const newActive = list?.find((item) =>
        isSameOperator(item, { nodeOperatorId, module }),
      );
      if (newActive) setActive(newActive);
    },
    [list, setActive],
  );

  const identity = useMemo(
    () => ({
      isPending,
      nodeOperator: active,
      activeModule: active?.module,
    }),
    [active, isPending],
  );

  const selection = useMemo(
    () => ({
      needsSelection,
      selectionFilter,
      isDiscovering,
      operators: list,
      dismissSelection,
      requestSelection,
      switchNodeOperator,
    }),
    [
      needsSelection,
      selectionFilter,
      isDiscovering,
      list,
      dismissSelection,
      requestSelection,
      switchNodeOperator,
    ],
  );

  return (
    <NodeOperatorContext.Provider value={identity}>
      <OperatorSelectionContext.Provider value={selection}>
        {children}
      </OperatorSelectionContext.Provider>
    </NodeOperatorContext.Provider>
  );
};
