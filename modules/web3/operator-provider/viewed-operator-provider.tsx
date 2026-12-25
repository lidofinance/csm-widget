import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useMemo,
} from 'react';
import { NodeOperatorContext, useNodeOperator } from './node-operator-provider';
import { ModuleNodeOperator } from './types';

type ViewedOperatorContextValue = {
  /** The viewed operator is also the wallet's active one */
  isActive: boolean;
};

const ViewedOperatorContext = createContext<ViewedOperatorContextValue | null>(
  null,
);

/** `null` outside a page that shows one operator to anyone */
export const useViewedOperator = () => useContext(ViewedOperatorContext);

/**
 * Whether links to the operator's own pages (Claim, Keys, Settings…) apply.
 * Those pages act on the active operator, so on a public operator page they
 * are shown only when the viewed operator is that one.
 */
export const useShowOwnerLinks = () => useViewedOperator()?.isActive ?? true;

/**
 * Makes `operator` the operator of the subtree, so the operator-scoped hooks
 * and cards read it. The wallet's selection is not changed.
 */
export const ViewedOperatorProvider: FC<
  PropsWithChildren<{ operator: ModuleNodeOperator }>
> = ({ operator, children }) => {
  const outer = useNodeOperator();
  const active = outer.nodeOperator;
  const isActive =
    active?.module === operator.module &&
    active.nodeOperatorId === operator.nodeOperatorId;

  const value = useMemo(
    () => ({
      ...outer,
      isPending: false,
      nodeOperator: operator,
      activeModule: operator.module,
      needsSelection: false,
      isDiscovering: false,
    }),
    [outer, operator],
  );
  const viewed = useMemo(() => ({ isActive }), [isActive]);

  return (
    <ViewedOperatorContext.Provider value={viewed}>
      <NodeOperatorContext.Provider value={value}>
        {children}
      </NodeOperatorContext.Provider>
    </ViewedOperatorContext.Provider>
  );
};
