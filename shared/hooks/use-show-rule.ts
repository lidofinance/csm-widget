import {
  MODULE_NAME,
  NodeOperatorShortInfo,
  OPERATOR_TYPE,
} from '@lidofinance/lido-csm-sdk';
import { CHAINS } from '@lidofinance/lido-ethereum-sdk';
import { useFeatureFlags } from 'config/feature-flags';
import {
  useDappStatus,
  useHasProtocolRole,
  useHasReportDelayedPenaltyRole,
  useInvites,
  useModule,
  useNodeOperator,
  useOperatorBalance,
  useIsTopUpAllocationSupported,
  useOperatorInfo,
  useSmSDK,
} from 'modules/web3';
import { useOperatorType } from 'modules/web3/hooks/use-operator-type';
import { useReferrer } from './use-referrer';
import { useCallback, useMemo } from 'react';
import {
  useCanClaimICSFlag,
  useCanClaimIDVTCFlag,
  useCanCreate0x01,
  useCanCreate0x02,
  useCanCreateCM,
  useCanCreateICS,
  useCanCreateIDVTC,
  useCanCreateNodeOperator,
  useCreateOptions,
  useIcsApplyEnabled,
} from 'shared/hooks';
import { Address, isAddressEqual } from 'viem';
import { coerceShowFlags } from 'utils/coerce-show-flags';
import { evaluateShowRules } from 'utils/evaluate-show-rules';
import { isSurveysAvailable } from './is-surveys-available';

export type ShowRule =
  | 'IS_MAINNET'
  | 'IS_CONNECTED_WALLET'
  | 'NOT_NODE_OPERATOR'
  | 'IS_NODE_OPERATOR'
  | 'CAN_CREATE'
  | 'CAN_CREATE_0X01'
  | 'CAN_CREATE_ICS'
  | 'CAN_CREATE_IDVTC'
  | 'CAN_CREATE_0X02'
  | 'CAN_CREATE_CM'
  | 'HAS_KEYS'
  | 'HAS_INVITES'
  | 'HAS_MANAGER_ROLE'
  | 'HAS_REWARDS_ROLE'
  | 'HAS_CLAIMER_ROLE'
  | 'HAS_ANY_ROLE'
  | 'HAS_OWNER_ROLE'
  | 'HAS_LOCKED_BOND'
  | 'HAS_REFERRER'
  | 'EL_DELAYED_PENALTY_REPORTER'
  | 'EL_TOP_UP_ALLOCATION_ENABLER'
  | 'CAN_CLAIM_ICS'
  | 'CAN_CLAIM_IDVTC'
  | 'ICS_APPLY_ENABLED'
  | 'HAS_APPLY_OPTIONS'
  | 'IS_SURVEYS_ACTIVE'
  | 'IS_CSM'
  | 'IS_CSM_02'
  | 'IS_CSM_FAMILY'
  | 'IS_CSM_FAMILY_SCOPE'
  | 'IS_CM'
  | 'CAN_TOGGLE_TOP_UP'
  | 'IS_IDVTC';

export type ShowFlags = Record<ShowRule, boolean>;

/** `undefined` means the flag's data is still loading */
export type ShowFlagsState = Record<ShowRule, boolean | undefined>;

const pendingGate = (pending: boolean, value: boolean) =>
  pending ? undefined : value;

const isManagerRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) => {
  return (
    (nodeOperator &&
      address &&
      isAddressEqual(nodeOperator.managerAddress, address)) ||
    false
  );
};

const isRewardsRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) => {
  return (
    (nodeOperator &&
      address &&
      isAddressEqual(nodeOperator.rewardsAddress, address)) ||
    false
  );
};

const isClaimerRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) => {
  return (
    (nodeOperator?.claimerAddress &&
      address &&
      isAddressEqual(nodeOperator.claimerAddress, address)) ||
    false
  );
};

const isOwnerRole = (
  nodeOperator: NodeOperatorShortInfo | undefined,
  address: Address | undefined,
) => {
  return nodeOperator?.extendedManagerPermissions
    ? isManagerRole(nodeOperator, address)
    : isRewardsRole(nodeOperator, address);
};

export const useShowFlagsState = (): ShowFlagsState => {
  const { isAccountActive, address, chainId } = useDappStatus();
  const { nodeOperator, isPending: isOperatorPending } = useNodeOperator();
  const { data: invites } = useInvites();
  const cmSdk = useSmSDK(MODULE_NAME.CM);
  const { data: isTopUpEnablerRole, isPending: isTopUpRolePending } =
    useHasProtocolRole('ENABLE_TOP_UP_ALLOCATION_ROLE', MODULE_NAME.CM);
  const { data: reportingRoleModules, isPending: isReportingRolePending } =
    useHasReportDelayedPenaltyRole();
  const { data: balance } = useOperatorBalance({
    nodeOperatorId: nodeOperator?.nodeOperatorId,
  });
  const { data: info, isLoading: isInfoLoading } = useOperatorInfo({
    nodeOperatorId: nodeOperator?.nodeOperatorId,
  });
  const canClaimICSFlag = useCanClaimICSFlag();
  const canClaimIDVTCFlag = useCanClaimIDVTCFlag();
  const { data: operatorType, isPending: isOperatorTypePending } =
    useOperatorType(nodeOperator);
  const { canCreate: canCreateNO, isPending: isCanCreatePending } =
    useCanCreateNodeOperator();
  const { canCreate: canCreate0x01, isPending: isCreate0x01Pending } =
    useCanCreate0x01();
  const { canCreate: canCreate0x02, isPending: isCreate0x02Pending } =
    useCanCreate0x02();
  const { canCreate: canCreateICS, isPending: isCreateICSPending } =
    useCanCreateICS();
  const { canCreate: canCreateIDVTC, isPending: isCreateIDVTCPending } =
    useCanCreateIDVTC();
  const { canCreate: canCreateCM, isPending: isCreateCMPending } =
    useCanCreateCM();
  const createOptions = useCreateOptions();
  const referrer = useReferrer();
  const featureFlags = useFeatureFlags();
  const { module, isCsmFamily } = useModule();
  const icsApplyEnabled = useIcsApplyEnabled();
  const {
    data: topUpSupported,
    isPending: isTopUpSupportedPending,
    isLoading: isTopUpSupportedLoading,
  } = useIsTopUpAllocationSupported();

  const hasManagerRole =
    isAccountActive && isManagerRole(nodeOperator, address);
  const hasRewardsRole =
    isAccountActive && isRewardsRole(nodeOperator, address);
  const hasClaimerRole =
    isAccountActive && isClaimerRole(nodeOperator, address);
  const isNodeOperator = hasManagerRole || hasRewardsRole;
  const isOperatorUnknown = isAccountActive && isOperatorPending;
  const canClaimICS = canClaimICSFlag.canClaim && isAccountActive;
  const canClaimIDVTC = canClaimIDVTCFlag.canClaim && isAccountActive;

  return useMemo(
    () => ({
      ['IS_MAINNET']: chainId === CHAINS.Mainnet,
      ['IS_CONNECTED_WALLET']: isAccountActive,
      ['NOT_NODE_OPERATOR']: pendingGate(isOperatorUnknown, !nodeOperator),
      ['IS_NODE_OPERATOR']: pendingGate(isOperatorUnknown, isNodeOperator),
      ['CAN_CREATE']: pendingGate(
        isAccountActive && isCanCreatePending,
        !!canCreateNO,
      ),
      ['CAN_CREATE_0X01']: pendingGate(
        isAccountActive && isCreate0x01Pending,
        canCreate0x01,
      ),
      ['CAN_CREATE_ICS']: pendingGate(
        isAccountActive && isCreateICSPending,
        canCreateICS,
      ),
      ['CAN_CREATE_IDVTC']: pendingGate(
        isAccountActive && isCreateIDVTCPending,
        canCreateIDVTC,
      ),
      ['CAN_CREATE_0X02']: pendingGate(
        isAccountActive && isCreate0x02Pending,
        canCreate0x02,
      ),
      ['CAN_CREATE_CM']: pendingGate(
        isAccountActive && isCreateCMPending,
        canCreateCM,
      ),
      ['HAS_KEYS']: pendingGate(isInfoLoading, !!info?.totalAddedKeys),
      ['HAS_MANAGER_ROLE']: pendingGate(isOperatorUnknown, hasManagerRole),
      ['HAS_REWARDS_ROLE']: pendingGate(isOperatorUnknown, hasRewardsRole),
      ['HAS_CLAIMER_ROLE']: pendingGate(isOperatorUnknown, hasClaimerRole),
      ['HAS_ANY_ROLE']: pendingGate(
        isOperatorUnknown,
        isNodeOperator || hasClaimerRole,
      ),
      ['HAS_OWNER_ROLE']: pendingGate(
        isOperatorUnknown,
        isAccountActive && isOwnerRole(nodeOperator, address),
      ),
      ['HAS_INVITES']: !!invites?.length,
      ['HAS_LOCKED_BOND']: !!balance?.locked,
      ['HAS_REFERRER']: !!referrer,
      ['EL_DELAYED_PENALTY_REPORTER']: pendingGate(
        isAccountActive && isReportingRolePending,
        (reportingRoleModules?.length ?? 0) > 0,
      ),
      ['EL_TOP_UP_ALLOCATION_ENABLER']: pendingGate(
        !!cmSdk && (isTopUpRolePending || isTopUpSupportedPending),
        !!isTopUpEnablerRole && !!topUpSupported,
      ),
      ['CAN_CLAIM_ICS']: pendingGate(
        isAccountActive && canClaimICSFlag.isPending,
        canClaimICS,
      ),
      ['CAN_CLAIM_IDVTC']: pendingGate(
        isAccountActive && canClaimIDVTCFlag.isPending,
        canClaimIDVTC,
      ),
      ['ICS_APPLY_ENABLED']: icsApplyEnabled,
      ['HAS_APPLY_OPTIONS']: pendingGate(
        isAccountActive && isCanCreatePending,
        createOptions.some(({ kind }) => kind === 'apply'),
      ),
      ['IS_SURVEYS_ACTIVE']: pendingGate(
        isOperatorUnknown,
        isSurveysAvailable(module, featureFlags),
      ),
      ['IS_CSM']: pendingGate(isOperatorUnknown, module === MODULE_NAME.CSM),
      ['IS_CSM_02']: pendingGate(
        isOperatorUnknown,
        module === MODULE_NAME.CSM_02,
      ),
      ['IS_CSM_FAMILY']: pendingGate(isOperatorUnknown, isCsmFamily),
      ['IS_CSM_FAMILY_SCOPE']: pendingGate(
        isOperatorUnknown,
        isCsmFamily || !nodeOperator,
      ),
      ['IS_CM']: pendingGate(isOperatorUnknown, module === MODULE_NAME.CM),
      ['CAN_TOGGLE_TOP_UP']: pendingGate(
        isOperatorUnknown || isTopUpSupportedLoading,
        module === MODULE_NAME.CM && !!topUpSupported,
      ),
      ['IS_IDVTC']: pendingGate(
        isNodeOperator && isOperatorTypePending,
        isNodeOperator && operatorType === OPERATOR_TYPE.CSM_IDVTC,
      ),
    }),
    [
      chainId,
      isAccountActive,
      isOperatorUnknown,
      nodeOperator,
      hasManagerRole,
      hasRewardsRole,
      hasClaimerRole,
      isNodeOperator,
      canCreateNO,
      isCanCreatePending,
      canCreate0x01,
      isCreate0x01Pending,
      canCreate0x02,
      isCreate0x02Pending,
      canCreateICS,
      isCreateICSPending,
      canCreateIDVTC,
      isCreateIDVTCPending,
      canCreateCM,
      isCreateCMPending,
      info?.totalAddedKeys,
      isInfoLoading,
      address,
      invites?.length,
      balance?.locked,
      referrer,
      reportingRoleModules,
      isReportingRolePending,
      cmSdk,
      isTopUpEnablerRole,
      isTopUpRolePending,
      canClaimICS,
      canClaimICSFlag.isPending,
      canClaimIDVTC,
      canClaimIDVTCFlag.isPending,
      featureFlags,
      module,
      operatorType,
      isOperatorTypePending,
      isCsmFamily,
      icsApplyEnabled,
      createOptions,
      topUpSupported,
      isTopUpSupportedPending,
      isTopUpSupportedLoading,
    ],
  );
};

export const useShowFlags = (): ShowFlags => {
  const state = useShowFlagsState();

  return useMemo(() => coerceShowFlags(state), [state]);
};

export const useShowRule = () => {
  const flags = useShowFlags();

  return useCallback(
    (condition: ShowRule): boolean => {
      return flags[condition];
    },
    [flags],
  );
};

export type ShowRuleProps = {
  showRules?: (ShowRule | ShowRule[])[];
  modules?: MODULE_NAME[];
};

export const useFilterShowRules = <T extends ShowRuleProps>(items: T[]) => {
  const check = useShowRule();
  const { module } = useModule();

  return useMemo(
    () =>
      items
        .filter(
          ({ modules }) =>
            !modules || (module !== undefined && modules.includes(module)),
        )
        .filter(({ showRules }) => evaluateShowRules(showRules, check)),
    [check, items, module],
  );
};
