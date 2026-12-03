import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDappStatus } from '../hooks';
import { resolveActiveOperator } from './resolve-active-operator';
import { useInvalidateOperatorCache } from './use-invalidate-operator-cache';
import { CachedOperatorRef, ModuleNodeOperator, OperatorRef } from './types';

export const useActiveNodeOperator = (
  list: ModuleNodeOperator[] | undefined,
  cachedRef: CachedOperatorRef | undefined,
  setCachedRef: (ref: CachedOperatorRef) => void,
) => {
  const [active, setActiveRaw] = useState<OperatorRef | undefined>();
  const [dismissed, setDismissed] = useState(false);
  const [selectionFilter, setSelectionFilter] = useState<
    MODULE_NAME[] | undefined
  >();
  const { address } = useDappStatus();
  const invalidate = useInvalidateOperatorCache();

  // A pick belongs to one wallet address.
  const [pickAddress, setPickAddress] = useState(address);
  if (address !== pickAddress) {
    setPickAddress(address);
    setActiveRaw(undefined);
    setDismissed(false);
  }

  const { operator: resolved, needsSelection: rawNeedsSelection } = useMemo(
    () => resolveActiveOperator(list, cachedRef, active),
    [list, cachedRef, active],
  );

  const setActive = useCallback((operator: OperatorRef) => {
    setDismissed(false);
    setSelectionFilter(undefined);
    setActiveRaw({
      nodeOperatorId: operator.nodeOperatorId,
      module: operator.module,
    });
  }, []);
  const dismissSelection = useCallback(() => {
    setDismissed(true);
    setSelectionFilter(undefined);
  }, []);
  const requestSelection = useCallback((modules?: MODULE_NAME[]) => {
    setSelectionFilter(Array.isArray(modules) ? modules : undefined);
    setDismissed(false);
  }, []);

  const needsSelection = rawNeedsSelection && !dismissed;

  const resolvedKey =
    resolved && `${resolved.module}:${resolved.nodeOperatorId}`;

  // Only a pick change writes the cache, so a cleared one (disconnect, eviction) is not rewritten from the still-resolved operator.
  const prevRef = useRef<{ address: typeof address; resolvedKey?: string }>({
    address,
  });
  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = { address, resolvedKey };
    if (prev.address !== address) {
      invalidate('operatorAndAddress');
    } else if (prev.resolvedKey !== resolvedKey && prev.resolvedKey) {
      invalidate('operator');
    }
    if (resolved && prev.resolvedKey !== resolvedKey) {
      setCachedRef({ id: resolved.nodeOperatorId, module: resolved.module });
    }
  }, [address, resolved, resolvedKey, invalidate, setCachedRef]);

  return {
    nodeOperator: resolved,
    setActive,
    needsSelection,
    selectionFilter,
    dismissSelection,
    requestSelection,
  };
};
