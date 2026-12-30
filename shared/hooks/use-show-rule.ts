import {
  MODULE_NAME,
  NodeOperatorShortInfo,
  OPERATOR_TYPE,
} from '@lidofinance/lido-csm-sdk';
import { CHAINS } from '@lidofinance/lido-ethereum-sdk';
import { useFeatureFlags } from 'config/feature-flags';
import { isWrapped2026Visible } from 'consts/wrapped';
import {
  useDappStatus,
  useHasProtocolRole,
  useInvites,
  useModule,
  useNodeOperator,
  useOperatorBalance,
  useIsTopUpAllocationSupported,
  useOperatorInfo,
} from 'modules/web3';
import { useOperatorType } from 'modules/web3/hooks/use-operator-type';
import { useModifyContext } from 'providers/modify-provider';
import { useCallback, useMemo } from 'react';
import {
  useCanClaimICS,
  useCanClaimIDVTC,
  useCanCreate0x01,
  useCanCreate0x02,
  useCanCreateICS,
  useCanCreateIDVTC,
  useCanCreateNodeOperator,
  useCreateOptions,
  useIcsApplyEnabled,
} from 'shared/hooks';
import { Address, isAddressEqual } from 'viem';
import { usePqPause } from './use-pq-pause';
import { isSurveysAvailable } from './is-surveys-available';
import { showRulesPass } from './show-rules-pass';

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
  | 'IS_CM'
  | 'CAN_TOGGLE_TOP_UP'
  | 'IS_IDVTC'
  | 'IS_WRAPPED_2026_VISIBLE'
  | 'HAS_WRAPPED_2026';

export type ShowFlags = Record<ShowRule, boolean>;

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

export const useShowFlags = (): ShowFlags => {
  const { isAccountActive, address, chainId } = useDappStatus();
  const { nodeOperator } = useNodeOperator();
  const { data: invites } = useInvites();
  const { data: isTopUpEnablerRole } = useHasProtocolRole(
    'ENABLE_TOP_UP_ALLOCATION_ROLE',
    MODULE_NAME.CM,
  );
  const { data: isReportingRole } = useHasProtocolRole(
    'REPORT_GENERAL_DELAYED_PENALTY_ROLE',
  );
  const { data: balance } = useOperatorBalance({
    nodeOperatorId: nodeOperator?.nodeOperatorId,
  });
  const { data: info } = useOperatorInfo({
    nodeOperatorId: nodeOperator?.nodeOperatorId,
  });
  const canClaimICS = useCanClaimICS();
  const canClaimIDVTC = useCanClaimIDVTC();
  const { data: operatorType } = useOperatorType(nodeOperator);
  const { canCreate: canCreateNO } = useCanCreateNodeOperator();
  const { canCreate: canCreate0x01 } = useCanCreate0x01();
  const { canCreate: canCreate0x02 } = useCanCreate0x02();
  const { canCreate: canCreateICS } = useCanCreateICS();
  const { canCreate: canCreateIDVTC } = useCanCreateIDVTC();
  const createOptions = useCreateOptions();
  const { referrer } = useModifyContext();
  const featureFlags = useFeatureFlags();
  const { module, isCsmFamily } = useModule();
  const icsApplyEnabled = useIcsApplyEnabled();
  const isPqPause = usePqPause();
  const { data: topUpSupported } = useIsTopUpAllocationSupported();

  const hasManagerRole =
    isAccountActive && isManagerRole(nodeOperator, address);
  const hasRewardsRole =
    isAccountActive && isRewardsRole(nodeOperator, address);
  const hasClaimerRole =
    isAccountActive && isClaimerRole(nodeOperator, address);
  const isNodeOperator = hasManagerRole || hasRewardsRole;

  return useMemo(
    () => ({
      ['IS_MAINNET']: chainId === CHAINS.Mainnet,
      ['IS_CONNECTED_WALLET']: isAccountActive,
      ['NOT_NODE_OPERATOR']: !nodeOperator,
      ['IS_NODE_OPERATOR']: isNodeOperator,
      ['CAN_CREATE']: !!canCreateNO,
      ['CAN_CREATE_0X01']: canCreate0x01,
      ['CAN_CREATE_ICS']: canCreateICS,
      ['CAN_CREATE_IDVTC']: canCreateIDVTC,
      ['CAN_CREATE_0X02']: canCreate0x02,
      ['HAS_KEYS']: !!info?.totalAddedKeys,
      ['HAS_MANAGER_ROLE']: hasManagerRole,
      ['HAS_REWARDS_ROLE']: hasRewardsRole,
      ['HAS_CLAIMER_ROLE']: hasClaimerRole,
      ['HAS_ANY_ROLE']: isNodeOperator || hasClaimerRole,
      ['HAS_OWNER_ROLE']: isAccountActive && isOwnerRole(nodeOperator, address),
      ['HAS_INVITES']: !!invites?.length,
      ['HAS_LOCKED_BOND']: !!balance?.locked,
      ['HAS_REFERRER']: !!referrer,
      ['EL_DELAYED_PENALTY_REPORTER']: !!isReportingRole,
      ['EL_TOP_UP_ALLOCATION_ENABLER']:
        !!isTopUpEnablerRole && !!topUpSupported,
      ['CAN_CLAIM_ICS']: !!canClaimICS && isAccountActive,
      ['CAN_CLAIM_IDVTC']: !!canClaimIDVTC && isAccountActive,
      // while paused, only existing operators can apply for a type
      ['ICS_APPLY_ENABLED']: icsApplyEnabled && !(isPqPause && !nodeOperator),
      ['HAS_APPLY_OPTIONS']: createOptions.some(({ kind }) => kind === 'apply'),
      ['IS_SURVEYS_ACTIVE']: isSurveysAvailable(module, featureFlags),
      ['IS_CSM']: module === MODULE_NAME.CSM,
      ['IS_CSM_02']: module === MODULE_NAME.CSM_02,
      ['IS_CSM_FAMILY']: isCsmFamily,
      ['IS_CM']: module === MODULE_NAME.CM,
      ['CAN_TOGGLE_TOP_UP']: module === MODULE_NAME.CM && !!topUpSupported,
      ['IS_IDVTC']: isNodeOperator && operatorType === OPERATOR_TYPE.CSM_IDVTC,
      ['IS_WRAPPED_2026_VISIBLE']: isWrapped2026Visible(),
      ['HAS_WRAPPED_2026']:
        isNodeOperator &&
        chainId === CHAINS.Mainnet &&
        module === MODULE_NAME.CSM,
    }),
    [
      chainId,
      isAccountActive,
      nodeOperator,
      hasManagerRole,
      hasRewardsRole,
      hasClaimerRole,
      isNodeOperator,
      canCreateNO,
      canCreate0x01,
      canCreate0x02,
      canCreateICS,
      canCreateIDVTC,
      info?.totalAddedKeys,
      address,
      invites?.length,
      balance?.locked,
      referrer,
      isReportingRole,
      isTopUpEnablerRole,
      canClaimICS,
      canClaimIDVTC,
      featureFlags,
      module,
      operatorType,
      isCsmFamily,
      icsApplyEnabled,
      isPqPause,
      createOptions,
      topUpSupported,
    ],
  );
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
        .filter(({ modules }) => !modules || modules.includes(module))
        .filter(({ showRules }) => showRulesPass(showRules, check)),
    [check, items, module],
  );
};
