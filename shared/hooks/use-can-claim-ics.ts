import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { useIcsProof } from 'modules/web3';
import { toConditionState } from 'shared/notifications/condition-state';
import type { ConditionState } from 'shared/notifications/types';
import { toClaimFlag, useClaimTypeQuery } from './claim-flag';

const useCanClaimICSQuery = () =>
  useClaimTypeQuery(useIcsProof(), OPERATOR_TYPE.CSM_ICS);

export const useCanClaimICSState = (): ConditionState =>
  toConditionState(useCanClaimICSQuery());

export const useCanClaimICS = () => useCanClaimICSState() === 'active';

export const useCanClaimICSFlag = () => toClaimFlag(useCanClaimICSQuery());
