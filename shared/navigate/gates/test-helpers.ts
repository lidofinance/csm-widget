import { PATH } from 'consts/urls';
import type { ShowFlags, ShowFlagsState, ShowRule } from 'shared/hooks';
import { evalPageGate } from './gate-verdict';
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

export type LoadResult = { terminal: PATH; pushes: number; looped: boolean };

const navigateArgOf = (page: PATH, state: ShowFlagsState): PATH | null => {
  const verdict = evalPageGate(page, state, false);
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

// Flags varied independently on top of an identity; everything the guards and
// resolution rules never read stays false. CAN_CREATE_IDVTC mirrors ICS.
const VARY = [
  'CAN_CREATE_0X01',
  'CAN_CREATE_ICS',
  'CAN_CREATE_0X02',
  'CAN_CREATE_CM',
  'ICS_APPLY_ENABLED',
  'CAN_CLAIM_ICS',
  'CAN_CLAIM_IDVTC',
  'EL_DELAYED_PENALTY_REPORTER',
  'CAN_TOGGLE_TOP_UP',
  'IS_SURVEYS_ACTIVE',
  'IS_IDVTC',
  'HAS_INVITES',
] as const satisfies readonly ShowRule[];

const fromIdentity = ({ module, connected, role }: Identity): ShowFlags => {
  const hasManager = role === 'manager' || role === 'both';
  const hasRewards = role === 'rewards' || role === 'both';
  const isOperator = hasManager || hasRewards;
  const hasClaimer = role === 'claimer';
  const family = module === 'csm' || module === 'csm_02';
  return makeFlags({
    IS_CONNECTED_WALLET: connected,
    NOT_NODE_OPERATOR: module === 'none',
    IS_NODE_OPERATOR: isOperator,
    HAS_MANAGER_ROLE: hasManager,
    HAS_REWARDS_ROLE: hasRewards,
    HAS_CLAIMER_ROLE: hasClaimer,
    HAS_ANY_ROLE: isOperator || hasClaimer,
    HAS_OWNER_ROLE: hasRewards,
    IS_CSM: module === 'csm',
    IS_CSM_02: module === 'csm_02',
    IS_CSM_FAMILY: family,
    IS_CSM_FAMILY_SCOPE: family || module === 'none',
    IS_CM: module === 'cm',
  });
};

// Mirrors the derivations in shared/hooks/use-show-rule.ts and the hooks behind
// it: states the real flags can never produce are excluded.
const isPossible = (flags: ShowFlags): boolean => {
  const {
    IS_CONNECTED_WALLET: connected,
    IS_NODE_OPERATOR: isOperator,
    IS_CSM: isCsm,
    IS_CSM_FAMILY: family,
  } = flags;

  const needsWallet =
    flags.CAN_CREATE_0X01 ||
    flags.CAN_CREATE_ICS ||
    flags.CAN_CREATE_0X02 ||
    flags.CAN_CREATE_CM ||
    flags.CAN_CLAIM_ICS ||
    flags.CAN_CLAIM_IDVTC ||
    flags.EL_DELAYED_PENALTY_REPORTER ||
    flags.HAS_INVITES;
  if (needsWallet && !connected) return false;
  // claims are strict-CSM and need the owner role
  if (
    (flags.CAN_CLAIM_ICS || flags.CAN_CLAIM_IDVTC) &&
    !(isCsm && isOperator)
  ) {
    return false;
  }
  // an IDVTC operator cannot claim IDVTC
  if (flags.IS_IDVTC && (!isOperator || !family || flags.CAN_CLAIM_IDVTC)) {
    return false;
  }
  if (flags.CAN_TOGGLE_TOP_UP && !flags.IS_CM) return false;
  return !(flags.IS_SURVEYS_ACTIVE && !family);
};

const applyVary = (base: ShowFlags, mask: number): ShowFlags => {
  const overrides: Partial<ShowFlags> = {};
  VARY.forEach((rule, index) => {
    overrides[rule] = Boolean(mask & (1 << index));
  });
  const merged = { ...base, ...overrides };
  const canCreate =
    merged.CAN_CREATE_0X01 ||
    merged.CAN_CREATE_ICS ||
    merged.CAN_CREATE_0X02 ||
    merged.CAN_CREATE_CM;
  return {
    ...merged,
    CAN_CREATE_IDVTC: merged.CAN_CREATE_ICS,
    CAN_CREATE: canCreate,
    EL_TOP_UP_ALLOCATION_ENABLER: merged.EL_DELAYED_PENALTY_REPORTER,
    HAS_APPLY_OPTIONS: merged.ICS_APPLY_ENABLED && !merged.CAN_CREATE_ICS,
  };
};

export const buildStates = (): ShowFlags[] => {
  const states: ShowFlags[] = [];
  for (const identity of IDENTITIES) {
    const base = fromIdentity(identity);
    for (let mask = 0; mask < 1 << VARY.length; mask += 1) {
      const flags = applyVary(base, mask);
      if (isPossible(flags)) states.push(flags);
    }
  }
  return states;
};

export const trueFlags = (flags: ShowFlags): string =>
  (Object.keys(flags) as ShowRule[]).filter((rule) => flags[rule]).join('+') ||
  'none';
