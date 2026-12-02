import type { NodeOperatorShortInfo } from '@lidofinance/lido-csm-sdk';
import { PATH } from 'consts/urls';
import type { ShowFlags, ShowFlagsState, ShowRule } from 'shared/hooks';
import {
  deriveShowFlagsState,
  type ShowFlagsInputs,
} from 'shared/hooks/show-flags';
import type { Address } from 'viem';
import { evalRoute } from './gate-verdict';
import { HOP_CAP, resolveTerminal } from './route-terminal';

export const makeFlags = (overrides: Partial<ShowFlags> = {}): ShowFlags => ({
  IS_MAINNET: false,
  IS_CONNECTED_WALLET: false,
  NOT_NODE_OPERATOR: false,
  IS_NODE_OPERATOR: false,
  CAN_CREATE: false,
  CAN_CREATE_0X01: false,
  CAN_CREATE_ICS: false,
  CAN_CREATE_IDVTC: false,
  CAN_CREATE_0X02: false,
  CAN_CREATE_CM: false,
  HAS_KEYS: false,
  HAS_INVITES: false,
  HAS_MANAGER_ROLE: false,
  HAS_REWARDS_ROLE: false,
  HAS_CLAIMER_ROLE: false,
  HAS_ANY_ROLE: false,
  HAS_OWNER_ROLE: false,
  HAS_LOCKED_BOND: false,
  HAS_REFERRER: false,
  EL_DELAYED_PENALTY_REPORTER: false,
  EL_TOP_UP_ALLOCATION_ENABLER: false,
  CAN_CLAIM_ICS: false,
  CAN_CLAIM_IDVTC: false,
  ICS_APPLY_ENABLED: false,
  HAS_APPLY_OPTIONS: false,
  IS_SURVEYS_ACTIVE: false,
  IS_CSM: false,
  IS_CSM_02: false,
  IS_CSM_FAMILY: false,
  IS_CSM_FAMILY_SCOPE: false,
  IS_CM: false,
  CAN_TOGGLE_TOP_UP: false,
  IS_IDVTC: false,
  ...overrides,
});

type LoadResult = { terminal: PATH; pushes: number; looped: boolean };

const navigateArgOf = (page: PATH, state: ShowFlagsState): PATH | null => {
  const verdict = evalRoute(page, state, false);
  return verdict.status === 'redirect' ? verdict.to : null;
};

// Replays a direct load: each <Navigate> is one router.push(resolveTerminal(arg)),
// and the pushed page may redirect again.
export const simulateLoad = (
  entry: PATH,
  state: ShowFlagsState,
): LoadResult => {
  let page = entry;
  let pushes = 0;
  for (let hop = 0; hop < HOP_CAP; hop += 1) {
    const arg = navigateArgOf(page, state);
    if (arg === null) return { terminal: page, pushes, looped: false };
    const target = resolveTerminal(arg, state);
    if (target.status !== 'ready') {
      return { terminal: page, pushes, looped: false };
    }
    page = target.path;
    pushes += 1;
  }
  return { terminal: page, pushes, looped: true };
};

type Identity = {
  module: 'csm' | 'csm_02' | 'cm' | 'none';
  connected: boolean;
  role?: 'manager' | 'rewards' | 'both' | 'claimer';
};

const IDENTITIES: Identity[] = [
  { module: 'none', connected: false },
  { module: 'none', connected: true },
  ...(['csm', 'csm_02', 'cm'] as const).flatMap((module) =>
    (['manager', 'rewards', 'both', 'claimer'] as const).map((role) => ({
      module,
      connected: true,
      role,
    })),
  ),
];

const MANAGER = '0x00000000000000000000000000000000000000a1' as Address;
const REWARDS = '0x00000000000000000000000000000000000000a2' as Address;
const CLAIMER = '0x00000000000000000000000000000000000000a3' as Address;

const idle = { canCreate: false, isPending: false };
const noClaim = { canClaim: false, isPending: false };

const BASE_INPUTS: ShowFlagsInputs = {
  chainId: 1,
  isAccountActive: false,
  address: undefined,
  nodeOperator: undefined,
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
  canClaimICS: noClaim,
  canClaimIDVTC: noClaim,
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
  isCSM: false,
  isCSM02: false,
  isCM: false,
  isCsmFamily: false,
  isIdvtcType: false,
  isOperatorTypePending: false,
};

// Raw query results varied independently; flags then come from the real deriveShowFlagsState
const VARY = [
  'create0x01',
  'createICS',
  'createIDVTC',
  'create0x02',
  'createCM',
  'icsApplyEnabled',
  'claimICS',
  'claimIDVTC',
  'reporter',
  'topUpEnabler',
  'topUpSupported',
  'surveys',
  'idvtcType',
  'invites',
] as const;
type Vary = (typeof VARY)[number];

const bit = (name: Vary) => 1 << VARY.indexOf(name);
const bits = (...names: Vary[]) =>
  names.reduce((mask, name) => mask | bit(name), 0);

// Combinations the query layer can never produce are not offered
const allowedVary = ({ module, connected, role }: Identity): number => {
  const family = module === 'csm' || module === 'csm_02';
  const isOperator =
    role === 'manager' || role === 'rewards' || role === 'both';
  const isOwner = role === 'rewards' || role === 'both';
  let mask = bit('icsApplyEnabled');
  if (connected) {
    mask |= bits(
      'create0x01',
      'createICS',
      'createIDVTC',
      'create0x02',
      'createCM',
      'reporter',
      'topUpEnabler',
      'topUpSupported',
      'invites',
    );
  }
  if (module === 'csm' && isOwner) mask |= bits('claimICS', 'claimIDVTC');
  if (family) mask |= bit('surveys');
  if (family && isOperator) mask |= bit('idvtcType');
  return mask;
};

const inputsFor = (identity: Identity, mask: number): ShowFlagsInputs => {
  const { module, connected, role } = identity;
  const on = (name: Vary) => Boolean(mask & bit(name));
  const hasOperator = module !== 'none';
  const address = !connected
    ? undefined
    : role === 'claimer'
      ? CLAIMER
      : role === 'rewards'
        ? REWARDS
        : MANAGER;
  const nodeOperator = hasOperator
    ? ({
        managerAddress: MANAGER,
        rewardsAddress: role === 'both' ? MANAGER : REWARDS,
        claimerAddress: CLAIMER,
        extendedManagerPermissions: false,
      } as unknown as NodeOperatorShortInfo)
    : undefined;
  const create = (name: Vary) => ({ canCreate: on(name), isPending: false });
  const create0x01 = create('create0x01');
  const createICS = create('createICS');
  const createIDVTC = create('createIDVTC');
  const create0x02 = create('create0x02');
  const createCM = create('createCM');
  const family = module === 'csm' || module === 'csm_02';

  return {
    ...BASE_INPUTS,
    isAccountActive: connected,
    address,
    nodeOperator,
    hasInvites: on('invites'),
    canCreate: {
      canCreate:
        create0x01.canCreate ||
        createICS.canCreate ||
        createIDVTC.canCreate ||
        create0x02.canCreate ||
        createCM.canCreate,
      isPending: false,
    },
    canCreate0x01: create0x01,
    canCreateICS: createICS,
    canCreateIDVTC: createIDVTC,
    canCreate0x02: create0x02,
    canCreateCM: createCM,
    hasApplyOptions: on('icsApplyEnabled') && !createICS.canCreate,
    canClaimICS: { canClaim: on('claimICS'), isPending: false },
    canClaimIDVTC: { canClaim: on('claimIDVTC'), isPending: false },
    icsApplyEnabled: on('icsApplyEnabled'),
    isReporter: on('reporter'),
    isTopUpEnablerRole: on('topUpEnabler'),
    topUpSupported: on('topUpSupported'),
    isSurveysAvailable: on('surveys'),
    isCSM: module === 'csm',
    isCSM02: module === 'csm_02',
    isCM: module === 'cm',
    isCsmFamily: family,
    isIdvtcType: on('idvtcType'),
  };
};

export const buildStates = (): ShowFlags[] => {
  const states: ShowFlags[] = [];
  for (const identity of IDENTITIES) {
    const allowed = allowedVary(identity);
    for (let mask = allowed; ; mask = (mask - 1) & allowed) {
      // IDVTC operators cannot claim IDVTC
      const clash = mask & bit('idvtcType') && mask & bit('claimIDVTC');
      if (!clash) {
        states.push(
          deriveShowFlagsState(inputsFor(identity, mask)) as ShowFlags,
        );
      }
      if (mask === 0) break;
    }
  }
  return states;
};

export const trueFlags = (flags: ShowFlags): string =>
  (Object.keys(flags) as ShowRule[]).filter((rule) => flags[rule]).join('+') ||
  'none';
