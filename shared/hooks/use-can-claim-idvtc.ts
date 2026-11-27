import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { useIdvtcProof } from 'modules/web3';
import { toConditionState } from 'shared/notifications/condition-state';
import type { ConditionState } from 'shared/notifications/types';
import { toClaimFlag, useClaimTypeQuery } from './claim-flag';

const useCanClaimIDVTCQuery = () =>
  useClaimTypeQuery(useIdvtcProof(), OPERATOR_TYPE.CSM_IDVTC);

export const useCanClaimIDVTCState = (): ConditionState =>
  toConditionState(useCanClaimIDVTCQuery());

export const useCanClaimIDVTC = () => useCanClaimIDVTCState() === 'active';

export const useCanClaimIDVTCFlag = () => toClaimFlag(useCanClaimIDVTCQuery());
