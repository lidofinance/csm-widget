import type { NodeOperatorShortInfo } from '@lidofinance/lido-csm-sdk';
import { Address, isAddressEqual } from 'viem';
import { mainnet } from 'viem/chains';
import { hasOperatorRole } from 'modules/web3/operator-provider/has-operator-role';
import type { ShowFlagsState } from './use-show-rule';

const pendingGate = (pending: boolean, value: boolean) =>
  pending ? undefined : value;

const isManagerRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) =>
  (nodeOperator &&
    address &&
    isAddressEqual(nodeOperator.managerAddress, address)) ||
  false;

const isRewardsRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) =>
  (nodeOperator &&
    address &&
    isAddressEqual(nodeOperator.rewardsAddress, address)) ||
  false;

const isClaimerRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) =>
  (nodeOperator?.claimerAddress &&
    address &&
    isAddressEqual(nodeOperator.claimerAddress, address)) ||
  false;

const isOwnerRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) =>
  nodeOperator?.extendedManagerPermissions
    ? isManagerRole(nodeOperator, address)
    : isRewardsRole(nodeOperator, address);

type CreateInput = { canCreate: boolean; isPending: boolean };

/** Plain values gathered by the provider; no SDK runtime imports so it stays unit-testable. */
export type ShowFlagsInputs = {
  chainId: number | undefined;
  isAccountActive: boolean;
  address: Address | undefined;
  nodeOperator: NodeOperatorShortInfo | undefined;
  isOperatorPending: boolean;
  hasInvites: boolean;
  hasLockedBond: boolean;
  hasKeys: boolean;
  isInfoLoading: boolean;
  hasReferrer: boolean;
  canCreate: { canCreate: boolean | undefined; isPending: boolean };
  canCreate0x01: CreateInput;
  canCreate0x02: CreateInput;
  canCreateICS: CreateInput;
  canCreateIDVTC: CreateInput;
  canCreateCM: CreateInput;
  hasApplyOptions: boolean;
  canClaimICS: { canClaim: boolean; isPending: boolean };
  canClaimIDVTC: { canClaim: boolean; isPending: boolean };
  icsApplyEnabled: boolean;
  isReporter: boolean;
  isReportingRolePending: boolean;
  hasCmSdk: boolean;
  isTopUpEnablerRole: boolean;
  isTopUpRolePending: boolean;
  topUpSupported: boolean;
  isTopUpSupportedPending: boolean;
  isTopUpSupportedLoading: boolean;
  isSurveysAvailable: boolean;
  isCSM: boolean;
  isCSM02: boolean;
  isCM: boolean;
  isCsmFamily: boolean;
  isIdvtcType: boolean;
  isOperatorTypePending: boolean;
};

export const deriveShowFlagsState = (i: ShowFlagsInputs): ShowFlagsState => {
  const { isAccountActive, address, nodeOperator } = i;
  const hasManagerRole =
    isAccountActive && isManagerRole(nodeOperator, address);
  const hasRewardsRole =
    isAccountActive && isRewardsRole(nodeOperator, address);
  const hasClaimerRole =
    isAccountActive && isClaimerRole(nodeOperator, address);
  const isNodeOperator =
    isAccountActive && !!nodeOperator && hasOperatorRole(nodeOperator, address);
  const isOperatorUnknown = isAccountActive && i.isOperatorPending;
  const createGate = (input: CreateInput) =>
    pendingGate(isAccountActive && input.isPending, input.canCreate);

  return {
    IS_MAINNET: i.chainId === mainnet.id,
    IS_CONNECTED_WALLET: isAccountActive,
    NOT_NODE_OPERATOR: pendingGate(isOperatorUnknown, !nodeOperator),
    IS_NODE_OPERATOR: pendingGate(isOperatorUnknown, isNodeOperator),
    CAN_CREATE: pendingGate(
      isAccountActive && i.canCreate.isPending,
      !!i.canCreate.canCreate,
    ),
    CAN_CREATE_0X01: createGate(i.canCreate0x01),
    CAN_CREATE_ICS: createGate(i.canCreateICS),
    CAN_CREATE_IDVTC: createGate(i.canCreateIDVTC),
    CAN_CREATE_0X02: createGate(i.canCreate0x02),
    CAN_CREATE_CM: createGate(i.canCreateCM),
    HAS_KEYS: pendingGate(i.isInfoLoading, i.hasKeys),
    HAS_MANAGER_ROLE: pendingGate(isOperatorUnknown, hasManagerRole),
    HAS_REWARDS_ROLE: pendingGate(isOperatorUnknown, hasRewardsRole),
    HAS_CLAIMER_ROLE: pendingGate(isOperatorUnknown, hasClaimerRole),
    HAS_ANY_ROLE: pendingGate(
      isOperatorUnknown,
      isNodeOperator || hasClaimerRole,
    ),
    HAS_OWNER_ROLE: pendingGate(
      isOperatorUnknown,
      isAccountActive && isOwnerRole(nodeOperator, address),
    ),
    HAS_INVITES: i.hasInvites,
    HAS_LOCKED_BOND: i.hasLockedBond,
    HAS_REFERRER: i.hasReferrer,
    EL_DELAYED_PENALTY_REPORTER: pendingGate(
      isAccountActive && i.isReportingRolePending,
      i.isReporter,
    ),
    EL_TOP_UP_ALLOCATION_ENABLER: pendingGate(
      isAccountActive &&
        i.hasCmSdk &&
        (i.isTopUpRolePending || i.isTopUpSupportedPending),
      i.isTopUpEnablerRole && i.topUpSupported,
    ),
    CAN_CLAIM_ICS: pendingGate(
      isAccountActive && i.canClaimICS.isPending,
      i.canClaimICS.canClaim && isAccountActive,
    ),
    CAN_CLAIM_IDVTC: pendingGate(
      isAccountActive && i.canClaimIDVTC.isPending,
      i.canClaimIDVTC.canClaim && isAccountActive,
    ),
    ICS_APPLY_ENABLED: i.icsApplyEnabled,
    HAS_APPLY_OPTIONS: pendingGate(
      isAccountActive && i.canCreate.isPending,
      i.hasApplyOptions,
    ),
    IS_SURVEYS_ACTIVE: pendingGate(isOperatorUnknown, i.isSurveysAvailable),
    IS_CSM: pendingGate(isOperatorUnknown, i.isCSM),
    IS_CSM_02: pendingGate(isOperatorUnknown, i.isCSM02),
    IS_CSM_FAMILY: pendingGate(isOperatorUnknown, i.isCsmFamily),
    IS_CSM_FAMILY_SCOPE: pendingGate(
      isOperatorUnknown,
      i.isCsmFamily || !nodeOperator,
    ),
    IS_CM: pendingGate(isOperatorUnknown, i.isCM),
    CAN_TOGGLE_TOP_UP: pendingGate(
      isOperatorUnknown || i.isTopUpSupportedLoading,
      i.isCM && i.topUpSupported,
    ),
    IS_IDVTC: pendingGate(
      isNodeOperator && i.isOperatorTypePending,
      isNodeOperator && i.isIdvtcType,
    ),
  };
};
