import { MODULE_NAME, OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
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
import { createContext, FC, PropsWithChildren, useMemo } from 'react';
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
import { isSurveysAvailable } from './is-surveys-available';
import { deriveShowFlagsState } from './show-flags';
import type { ShowFlagsState } from './use-show-rule';

const useComputeShowFlagsState = (): ShowFlagsState => {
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
  const { canClaim: canClaimICS, isPending: isClaimICSPending } =
    canClaimICSFlag;
  const { canClaim: canClaimIDVTC, isPending: isClaimIDVTCPending } =
    canClaimIDVTCFlag;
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

  const isOperatorTypeIdvtc = operatorType === OPERATOR_TYPE.CSM_IDVTC;

  return useMemo(
    () =>
      deriveShowFlagsState({
        chainId,
        isAccountActive,
        address,
        nodeOperator,
        isOperatorPending,
        hasInvites: !!invites?.length,
        hasLockedBond: !!balance?.locked,
        hasKeys: !!info?.totalAddedKeys,
        isInfoLoading,
        hasReferrer: !!referrer,
        canCreate: { canCreate: canCreateNO, isPending: isCanCreatePending },
        canCreate0x01: {
          canCreate: canCreate0x01,
          isPending: isCreate0x01Pending,
        },
        canCreate0x02: {
          canCreate: canCreate0x02,
          isPending: isCreate0x02Pending,
        },
        canCreateICS: {
          canCreate: canCreateICS,
          isPending: isCreateICSPending,
        },
        canCreateIDVTC: {
          canCreate: canCreateIDVTC,
          isPending: isCreateIDVTCPending,
        },
        canCreateCM: { canCreate: canCreateCM, isPending: isCreateCMPending },
        hasApplyOptions: createOptions.some(({ kind }) => kind === 'apply'),
        canClaimICS: {
          canClaim: canClaimICS,
          isPending: isClaimICSPending,
        },
        canClaimIDVTC: {
          canClaim: canClaimIDVTC,
          isPending: isClaimIDVTCPending,
        },
        icsApplyEnabled,
        isReporter: (reportingRoleModules?.length ?? 0) > 0,
        isReportingRolePending,
        hasCmSdk: !!cmSdk,
        isTopUpEnablerRole: !!isTopUpEnablerRole,
        isTopUpRolePending,
        topUpSupported: !!topUpSupported,
        isTopUpSupportedPending,
        isTopUpSupportedLoading,
        isSurveysAvailable: isSurveysAvailable(module, featureFlags),
        isCSM: module === MODULE_NAME.CSM,
        isCSM02: module === MODULE_NAME.CSM_02,
        isCM: module === MODULE_NAME.CM,
        isCsmFamily,
        isIdvtcType: isOperatorTypeIdvtc,
        isOperatorTypePending,
      }),
    [
      chainId,
      isAccountActive,
      address,
      nodeOperator,
      isOperatorPending,
      invites?.length,
      balance?.locked,
      info?.totalAddedKeys,
      isInfoLoading,
      referrer,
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
      createOptions,
      canClaimICS,
      isClaimICSPending,
      canClaimIDVTC,
      isClaimIDVTCPending,
      icsApplyEnabled,
      reportingRoleModules,
      isReportingRolePending,
      cmSdk,
      isTopUpEnablerRole,
      isTopUpRolePending,
      topUpSupported,
      isTopUpSupportedPending,
      isTopUpSupportedLoading,
      featureFlags,
      module,
      isCsmFamily,
      isOperatorTypeIdvtc,
      isOperatorTypePending,
    ],
  );
};

/** `null` outside the provider */
export const ShowFlagsContext = createContext<ShowFlagsState | null>(null);

export const ShowFlagsProvider: FC<PropsWithChildren> = ({ children }) => (
  <ShowFlagsContext.Provider value={useComputeShowFlagsState()}>
    {children}
  </ShowFlagsContext.Provider>
);
