import { PATH } from 'consts/urls';
import type { ShowFlags, ShowFlagsState, ShowRule } from 'shared/hooks';

export type ResolveRule = {
  /** Exactly the flags `resolve` reads; checked by route-consistency.spec */
  deps: ShowRule[];
  resolve: (flags: ShowFlags) => PATH;
};

export const hasRole = (flags: ShowFlags) =>
  flags.HAS_MANAGER_ROLE || flags.HAS_REWARDS_ROLE;

const ROLE_DEPS: ShowRule[] = ['HAS_MANAGER_ROLE', 'HAS_REWARDS_ROLE'];

const roleOrInbox = (path: PATH): ResolveRule => ({
  deps: ROLE_DEPS,
  resolve: (flags) => (hasRole(flags) ? path : PATH.SETTINGS_INBOX),
});

const cmOnly = (path: PATH): ResolveRule => ({
  deps: ['IS_CM'],
  resolve: (flags) => (flags.IS_CM ? path : PATH.SETTINGS),
});

const roleOrClaim = (path: PATH): ResolveRule => ({
  deps: [...ROLE_DEPS, 'HAS_ANY_ROLE'],
  resolve: (flags) =>
    hasRole(flags) ? path : flags.HAS_ANY_ROLE ? PATH.BOND_CLAIM : PATH.HOME,
});

// Navigation-time corrections: where a link or direct load should land before access guards run
export const ROUTE_RESOLUTION: Partial<Record<PATH, ResolveRule>> = {
  [PATH.SETTINGS]: roleOrInbox(PATH.SETTINGS),
  [PATH.SETTINGS_REWARDS_ADDRESS]: roleOrInbox(PATH.SETTINGS_REWARDS_ADDRESS),
  [PATH.SETTINGS_MANAGER_ADDRESS]: roleOrInbox(PATH.SETTINGS_MANAGER_ADDRESS),
  [PATH.SETTINGS_CLAIMER]: roleOrInbox(PATH.SETTINGS_CLAIMER),
  [PATH.SETTINGS_SPLITS]: roleOrInbox(PATH.SETTINGS_SPLITS),
  [PATH.SETTINGS_GENERAL]: cmOnly(PATH.SETTINGS_GENERAL),
  [PATH.SETTINGS_METADATA]: cmOnly(PATH.SETTINGS_METADATA),

  [PATH.CREATE]: {
    deps: [
      ...ROLE_DEPS,
      'CAN_CREATE',
      'HAS_APPLY_OPTIONS',
      'CAN_CREATE_0X01',
      'CAN_CREATE_ICS',
      'CAN_CREATE_IDVTC',
      'CAN_CREATE_0X02',
      'CAN_CREATE_CM',
    ],
    resolve: (flags) => {
      if (hasRole(flags) && !flags.CAN_CREATE) return PATH.KEYS;
      if (flags.HAS_APPLY_OPTIONS) return PATH.CREATE;
      const csmCreatable =
        flags.CAN_CREATE_0X01 ||
        flags.CAN_CREATE_ICS ||
        flags.CAN_CREATE_IDVTC ||
        flags.CAN_CREATE_0X02;
      // CM-only wallets have no Acknowledgement; curated-operator-success relies on this collapse
      return flags.CAN_CREATE_CM && !csmCreatable
        ? PATH.CREATE_CM
        : PATH.CREATE;
    },
  },

  [PATH.KEYS]: {
    deps: ROLE_DEPS,
    resolve: (flags) => (hasRole(flags) ? PATH.KEYS : PATH.CREATE),
  },
  [PATH.KEYS_SUBMIT]: {
    deps: ['HAS_MANAGER_ROLE'],
    resolve: (flags) => (flags.HAS_MANAGER_ROLE ? PATH.KEYS_SUBMIT : PATH.KEYS),
  },
  [PATH.KEYS_DELETE]: {
    deps: ROLE_DEPS,
    resolve: (flags) => (hasRole(flags) ? PATH.KEYS_DELETE : PATH.CREATE),
  },

  // A claimer-only wallet is kept inside the claim page
  [PATH.BOND]: roleOrClaim(PATH.BOND),
  [PATH.BOND_ADD]: roleOrClaim(PATH.BOND_ADD),
  [PATH.BOND_UNLOCK]: roleOrClaim(PATH.BOND_UNLOCK),
  [PATH.BOND_CLAIM]: {
    deps: ['HAS_ANY_ROLE'],
    resolve: (flags) => (flags.HAS_ANY_ROLE ? PATH.BOND_CLAIM : PATH.HOME),
  },

  [PATH.DELAYED_PENALTY]: {
    deps: [],
    resolve: () => PATH.DELAYED_PENALTY_REPORT,
  },

  [PATH.TYPE]: {
    deps: [
      'ICS_APPLY_ENABLED',
      'CAN_CLAIM_ICS',
      'CAN_CLAIM_IDVTC',
      ...ROLE_DEPS,
    ],
    resolve: (flags) => {
      if (flags.ICS_APPLY_ENABLED) return PATH.TYPE;
      if (flags.CAN_CLAIM_ICS && hasRole(flags)) return PATH.TYPE_ICS_CLAIM;
      if (flags.CAN_CLAIM_IDVTC && hasRole(flags)) {
        return PATH.TYPE_IDVTC_CLAIM;
      }
      return PATH.HOME;
    },
  },
  [PATH.TYPE_ICS_CLAIM]: {
    deps: ['CAN_CLAIM_ICS', 'ICS_APPLY_ENABLED'],
    resolve: (flags) =>
      flags.CAN_CLAIM_ICS
        ? PATH.TYPE_ICS_CLAIM
        : flags.ICS_APPLY_ENABLED
          ? PATH.TYPE_ICS_SYSTEM
          : PATH.HOME,
  },
  [PATH.TYPE_IDVTC_CLAIM]: {
    deps: ['CAN_CLAIM_IDVTC', 'ICS_APPLY_ENABLED'],
    resolve: (flags) =>
      flags.CAN_CLAIM_IDVTC
        ? PATH.TYPE_IDVTC_CLAIM
        : flags.ICS_APPLY_ENABLED
          ? PATH.TYPE_IDVTC_DESCRIPTION
          : PATH.HOME,
  },
};

export const resolvePath = (path: PATH, flags: ShowFlags): PATH =>
  ROUTE_RESOLUTION[path]?.resolve(flags) ?? path;

export const isResolutionReady = (path: PATH, state: ShowFlagsState): boolean =>
  (ROUTE_RESOLUTION[path]?.deps ?? []).every(
    (rule) => state[rule] !== undefined,
  );
