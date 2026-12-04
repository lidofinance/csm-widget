import { KeyWithStatus } from '@lidofinance/lido-csm-sdk';
import { useQueries } from '@tanstack/react-query';
import { CSM_FAMILY_MODULES } from 'consts';
import {
  operatorKeysQueryOptions,
  useLidoSDK,
  useNodeOperator,
} from 'modules/web3';
import { ModuleNodeOperator } from 'modules/web3/operator-provider/types';
import { useMemo } from 'react';
import { selectKeysBreakdown } from 'utils';
import { useMyOperators } from './use-my-operators';

const EMPTY: ModuleNodeOperator[] = [];
const hasIssues = (keys: KeyWithStatus[]) =>
  selectKeysBreakdown(keys).issuesCount > 0;

const isSameOperator = (
  a: ModuleNodeOperator,
  b: ModuleNodeOperator | undefined,
) => !!b && a.module === b.module && a.nodeOperatorId === b.nodeOperatorId;

/**
 * Operators whose keys have issues, for the nav counter on every route.
 * Reading keys is the most expensive call in the app (contracts, event logs
 * and the CL per key), so only the active operator's keys are fetched here —
 * the alerts watcher needs them anyway. Other operators count once their keys
 * are in the cache, e.g. after a visit to My Operators.
 */
export const useMyOperatorsIssues = () => {
  const { sm } = useLidoSDK();
  const { nodeOperator: active } = useNodeOperator();
  const { data = EMPTY } = useMyOperators();
  const operators = useMemo(
    () => data.filter((op) => CSM_FAMILY_MODULES.includes(op.module)),
    [data],
  );
  return useQueries({
    queries: operators.map((op) => {
      const options = operatorKeysQueryOptions({
        sdk: sm.get(op.module),
        nodeOperatorId: op.nodeOperatorId,
      });
      return {
        ...options,
        enabled: options.enabled && isSameOperator(op, active),
        select: hasIssues,
      };
    }),
    combine: (results) => operators.filter((_, i) => results[i]?.data),
  });
};
