import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import {
  useDappStatus,
  useModule,
  useNodeOperator,
  useOperatorIsOwner,
  useOperatorType,
} from 'modules/web3';
import { toConditionState } from 'shared/notifications/condition-state';

type QueryLike = { isPending: boolean };

/** Pending only while the gate is open and a query is still loading; errored queries settle to false */
export const isClaimPending = (gate: boolean, queries: QueryLike[]): boolean =>
  gate && queries.some((query) => query.isPending);

type ProofQuery = {
  isPending: boolean;
  isSuccess: boolean;
  data?: { proof?: unknown; isConsumed?: boolean } | null;
};

/** Claim condition for a curve type: CSM owner, not already that type, with an unconsumed proof */
export const useClaimTypeQuery = (
  proofQuery: ProofQuery,
  ownType: OPERATOR_TYPE,
) => {
  const { isCSM } = useModule();
  const { nodeOperator } = useNodeOperator();
  const nodeOperatorId = nodeOperator?.nodeOperatorId;
  const { address } = useDappStatus();
  const isOwnerQuery = useOperatorIsOwner({ nodeOperatorId });
  const operatorTypeQuery = useOperatorType(isCSM ? nodeOperator : undefined);

  const gate = isCSM && nodeOperatorId !== undefined && !!address;
  const queries = [proofQuery, isOwnerQuery, operatorTypeQuery];
  const active = () =>
    !!isOwnerQuery.data &&
    operatorTypeQuery.data !== ownType &&
    !!proofQuery.data?.proof &&
    !proofQuery.data.isConsumed;

  return { gate, queries, active };
};

/** Claim state for show flags: errored queries settle to inactive instead of staying unknown */
export const toClaimFlag = (query: ReturnType<typeof useClaimTypeQuery>) => ({
  isPending: isClaimPending(query.gate, query.queries),
  canClaim: toConditionState(query) === 'active',
});
