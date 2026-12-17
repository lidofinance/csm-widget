import type { NodeOperatorShortInfo } from '@lidofinance/lido-csm-sdk';
import type { Address } from 'viem';
import { deriveShowFlagsState, ShowFlagsInputs } from './show-flags';

const MANAGER = '0x00000000000000000000000000000000000000a1' as Address;
const REWARDS = '0x00000000000000000000000000000000000000a2' as Address;
const CLAIMER = '0x00000000000000000000000000000000000000a3' as Address;
const STRANGER = '0x00000000000000000000000000000000000000a4' as Address;

const operator = {
  managerAddress: MANAGER,
  rewardsAddress: REWARDS,
  claimerAddress: CLAIMER,
  extendedManagerPermissions: false,
} as unknown as NodeOperatorShortInfo;

const idle = { canCreate: false, isPending: false };

const base: ShowFlagsInputs = {
  chainId: 1,
  isAccountActive: true,
  address: MANAGER,
  nodeOperator: operator,
  isOperatorPending: false,
  hasInvites: false,
  hasLockedBond: false,
  hasKeys: false,
  isInfoLoading: false,
  hasReferrer: false,
  canCreate: idle,
  canCreate0x01: idle,
  canCreate0x02: idle,
  canCreateICS: idle,
  canCreateIDVTC: idle,
  canCreateCM: idle,
  hasApplyOptions: false,
  canClaimICS: { canClaim: false, isPending: false },
  canClaimIDVTC: { canClaim: false, isPending: false },
  icsApplyEnabled: false,
  isReporter: false,
  isReportingRolePending: false,
  hasCmSdk: true,
  isTopUpEnablerRole: false,
  isTopUpRolePending: false,
  topUpSupported: false,
  isTopUpSupportedPending: false,
  isTopUpSupportedLoading: false,
  isSurveysAvailable: false,
  isCSM: true,
  isCSM02: false,
  isCM: false,
  isCsmFamily: true,
  isIdvtcType: false,
  isOperatorTypePending: false,
};

const derive = (patch: Partial<ShowFlagsInputs> = {}) =>
  deriveShowFlagsState({ ...base, ...patch });

const identityCases: [string, Partial<ShowFlagsInputs>][] = [
  ['manager', { address: MANAGER }],
  ['rewards', { address: REWARDS }],
  ['claimer', { address: CLAIMER }],
  ['stranger', { address: STRANGER }],
  ['no operator', { nodeOperator: undefined }],
  ['disconnected', { isAccountActive: false, address: undefined }],
  ['operator pending', { isOperatorPending: true, nodeOperator: undefined }],
  [
    'disconnected + pending',
    { isAccountActive: false, address: undefined, isOperatorPending: true },
  ],
];

describe('deriveShowFlagsState identity', () => {
  it.each(identityCases)(
    'IS_NODE_OPERATOR === HAS_MANAGER_ROLE || HAS_REWARDS_ROLE (%s)',
    (_name, patch) => {
      const s = derive(patch);
      const { HAS_MANAGER_ROLE: m, HAS_REWARDS_ROLE: r } = s;
      if (m === undefined || r === undefined) {
        expect(s.IS_NODE_OPERATOR).toBeUndefined();
      } else {
        expect(s.IS_NODE_OPERATOR).toBe(m || r);
      }
    },
  );

  it.each(identityCases)(
    'NOT_NODE_OPERATOR pending iff role flags pending (%s)',
    (_name, patch) => {
      const s = derive(patch);
      const pending = s.HAS_MANAGER_ROLE === undefined;
      expect(s.HAS_REWARDS_ROLE === undefined).toBe(pending);
      expect(s.NOT_NODE_OPERATOR === undefined).toBe(pending);
      expect(s.IS_NODE_OPERATOR === undefined).toBe(pending);
    },
  );

  it('manager and rewards addresses are node operators, claimer is not', () => {
    expect(derive({ address: MANAGER }).IS_NODE_OPERATOR).toBe(true);
    expect(derive({ address: REWARDS }).IS_NODE_OPERATOR).toBe(true);
    expect(derive({ address: CLAIMER }).IS_NODE_OPERATOR).toBe(false);
    expect(derive({ address: CLAIMER }).HAS_ANY_ROLE).toBe(true);
  });

  it('pending only while connected', () => {
    expect(
      derive({ isAccountActive: false, isOperatorPending: true })
        .IS_NODE_OPERATOR,
    ).toBe(false);
    expect(
      derive({ isOperatorPending: true }).IS_NODE_OPERATOR,
    ).toBeUndefined();
  });
});

describe('deriveShowFlagsState pending gates', () => {
  const perTypeKeys = [
    'canCreate0x01',
    'canCreate0x02',
    'canCreateICS',
    'canCreateIDVTC',
    'canCreateCM',
  ] as const;

  it('HAS_APPLY_OPTIONS and CAN_CREATE follow the aggregate create pending', () => {
    for (const isPending of [true, false]) {
      const s = derive({ canCreate: { canCreate: true, isPending } });
      expect(s.CAN_CREATE === undefined).toBe(isPending);
      expect(s.HAS_APPLY_OPTIONS === undefined).toBe(isPending);
    }
  });

  it('per-type CAN_CREATE_* pending iff its own query pending', () => {
    for (const key of perTypeKeys) {
      const s = derive({ [key]: { canCreate: true, isPending: true } });
      const flag = {
        canCreate0x01: 'CAN_CREATE_0X01',
        canCreate0x02: 'CAN_CREATE_0X02',
        canCreateICS: 'CAN_CREATE_ICS',
        canCreateIDVTC: 'CAN_CREATE_IDVTC',
        canCreateCM: 'CAN_CREATE_CM',
      }[key] as keyof typeof s;
      expect(s[flag]).toBeUndefined();
      expect(s.CAN_CREATE).toBe(false);
    }
  });

  it('create flags are never pending when disconnected', () => {
    const s = derive({
      isAccountActive: false,
      address: undefined,
      canCreate: { canCreate: false, isPending: true },
      canCreateICS: { canCreate: false, isPending: true },
    });
    expect(s.CAN_CREATE).toBe(false);
    expect(s.HAS_APPLY_OPTIONS).toBe(false);
    expect(s.CAN_CREATE_ICS).toBe(false);
  });

  it('EL_TOP_UP_ALLOCATION_ENABLER is not pending when disconnected', () => {
    const s = derive({
      isAccountActive: false,
      address: undefined,
      isTopUpRolePending: true,
      isTopUpSupportedPending: true,
    });
    expect(s.EL_TOP_UP_ALLOCATION_ENABLER).toBe(false);
  });

  it('EL_TOP_UP_ALLOCATION_ENABLER is not pending without a CM sdk', () => {
    const s = derive({ hasCmSdk: false, isTopUpRolePending: true });
    expect(s.EL_TOP_UP_ALLOCATION_ENABLER).toBe(false);
  });

  it('EL_TOP_UP_ALLOCATION_ENABLER pending while connected with CM sdk', () => {
    expect(
      derive({ isTopUpSupportedPending: true }).EL_TOP_UP_ALLOCATION_ENABLER,
    ).toBeUndefined();
  });

  it('IS_IDVTC pends only for node operators', () => {
    expect(derive({ isOperatorTypePending: true }).IS_IDVTC).toBeUndefined();
    expect(
      derive({ isOperatorTypePending: true, address: STRANGER }).IS_IDVTC,
    ).toBe(false);
  });

  it('IS_MAINNET reflects the chain id', () => {
    expect(derive({ chainId: 1 }).IS_MAINNET).toBe(true);
    expect(derive({ chainId: 560048 }).IS_MAINNET).toBe(false);
  });
});
