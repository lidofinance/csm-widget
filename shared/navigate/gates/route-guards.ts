import { PATH } from 'consts/urls';
import type { ShowFlagsState, ShowRule } from 'shared/hooks';

export type RouteGuard = {
  rule: ShowRule;
  redirect?: PATH; // defaults to PATH.HOME
  /** Eligibility that may flip false after the page's own action; a latched PageGate skips it */
  latchable?: true;
};

export type GuardVerdict =
  { status: 'ok' } | { status: 'pending' } | { status: 'redirect'; to: PATH };

const OPERATOR_ONLY: RouteGuard[] = [{ rule: 'IS_NODE_OPERATOR' }];
const CSM_FAMILY_SCOPE: RouteGuard[] = [{ rule: 'IS_CSM_FAMILY_SCOPE' }];
const TYPE_APPLY: RouteGuard[] = [
  { rule: 'IS_CSM_FAMILY_SCOPE' },
  { rule: 'ICS_APPLY_ENABLED' },
];
const TYPE_CLAIM: RouteGuard[] = [
  { rule: 'IS_CSM' },
  { rule: 'IS_NODE_OPERATOR' },
];
const DELAYED_PENALTY_GUARDS: RouteGuard[] = [
  { rule: 'IS_CONNECTED_WALLET' },
  { rule: 'EL_DELAYED_PENALTY_REPORTER' },
];

const createGuards = (rule: ShowRule): RouteGuard[] => [
  { rule: 'IS_CONNECTED_WALLET' },
  { rule, redirect: PATH.CREATE, latchable: true },
];

// Evaluated in order, outer to inner; pages not listed here are open
export const ROUTE_GUARDS: Partial<Record<PATH, RouteGuard[]>> = {
  [PATH.CSM]: [{ rule: 'NOT_NODE_OPERATOR' }],

  [PATH.CREATE]: [{ rule: 'IS_CONNECTED_WALLET' }, { rule: 'CAN_CREATE' }],
  [PATH.CREATE_0x01]: createGuards('CAN_CREATE_0X01'),
  [PATH.CREATE_ICS]: createGuards('CAN_CREATE_ICS'),
  [PATH.CREATE_IDVTC]: createGuards('CAN_CREATE_IDVTC'),
  [PATH.CREATE_0x02]: createGuards('CAN_CREATE_0X02'),
  [PATH.CREATE_CM]: createGuards('CAN_CREATE_CM'),

  [PATH.KEYS]: [{ rule: 'IS_NODE_OPERATOR', redirect: PATH.CREATE }],
  [PATH.KEYS_DELETE]: [{ rule: 'IS_NODE_OPERATOR', redirect: PATH.CREATE }],
  [PATH.KEYS_SUBMIT]: [
    { rule: 'IS_NODE_OPERATOR', redirect: PATH.CREATE },
    { rule: 'HAS_MANAGER_ROLE', redirect: PATH.KEYS },
  ],
  [PATH.KEYS_NORMALIZE]: [
    { rule: 'IS_NODE_OPERATOR' },
    { rule: 'IS_CSM_FAMILY', redirect: PATH.KEYS },
  ],

  [PATH.BOND]: [{ rule: 'IS_NODE_OPERATOR', redirect: PATH.BOND_CLAIM }],
  [PATH.BOND_ADD]: OPERATOR_ONLY,
  [PATH.BOND_UNLOCK]: OPERATOR_ONLY,
  [PATH.BOND_CLAIM]: [{ rule: 'HAS_ANY_ROLE' }],

  [PATH.SETTINGS_REWARDS_ADDRESS]: OPERATOR_ONLY,
  [PATH.SETTINGS_MANAGER_ADDRESS]: OPERATOR_ONLY,
  [PATH.SETTINGS_CLAIMER]: OPERATOR_ONLY,
  [PATH.SETTINGS_SPLITS]: OPERATOR_ONLY,
  [PATH.SETTINGS_INBOX]: [{ rule: 'IS_CONNECTED_WALLET' }],
  [PATH.SETTINGS_GENERAL]: [
    { rule: 'IS_NODE_OPERATOR' },
    { rule: 'CAN_TOGGLE_TOP_UP' },
  ],
  [PATH.SETTINGS_METADATA]: [{ rule: 'IS_CM' }, { rule: 'IS_NODE_OPERATOR' }],

  [PATH.DELAYED_PENALTY]: DELAYED_PENALTY_GUARDS,
  [PATH.DELAYED_PENALTY_REPORT]: DELAYED_PENALTY_GUARDS,
  [PATH.DELAYED_PENALTY_CANCEL]: DELAYED_PENALTY_GUARDS,

  [PATH.TOP_UP_ALLOCATION]: [
    { rule: 'IS_CONNECTED_WALLET' },
    { rule: 'EL_TOP_UP_ALLOCATION_ENABLER' },
  ],

  [PATH.MY_OPERATORS]: [{ rule: 'IS_NODE_OPERATOR' }],
  [PATH.GROUP]: [
    { rule: 'IS_NODE_OPERATOR' },
    { rule: 'IS_CM', redirect: PATH.MY_OPERATORS },
  ],

  [PATH.IDVTC_DKG]: [
    { rule: 'IS_NODE_OPERATOR', redirect: PATH.CREATE },
    { rule: 'IS_IDVTC' },
  ],
  [PATH.IDVTC_MEMBERS]: [
    { rule: 'IS_NODE_OPERATOR', redirect: PATH.CREATE },
    { rule: 'IS_IDVTC' },
  ],

  [PATH.SURVEYS]: [{ rule: 'IS_SURVEYS_ACTIVE' }],

  [PATH.TYPE]: TYPE_APPLY,
  [PATH.TYPE_0X02]: CSM_FAMILY_SCOPE,
  [PATH.TYPE_ICS_SYSTEM]: CSM_FAMILY_SCOPE,
  [PATH.TYPE_IDVTC_DESCRIPTION]: CSM_FAMILY_SCOPE,
  [PATH.TYPE_ICS_APPLY]: TYPE_APPLY,
  [PATH.TYPE_IDVTC_APPLY]: TYPE_APPLY,
  [PATH.TYPE_ICS_CLAIM]: TYPE_CLAIM,
  [PATH.TYPE_IDVTC_CLAIM]: TYPE_CLAIM,
};

/** Ordered: a pending rule defers everything below it, the first failing rule redirects */
export const evalGuards = (
  guards: RouteGuard[],
  state: ShowFlagsState,
): GuardVerdict => {
  for (const { rule, redirect } of guards) {
    const allowed = state[rule];
    if (allowed === undefined) return { status: 'pending' };
    if (!allowed) return { status: 'redirect', to: redirect ?? PATH.HOME };
  }
  return { status: 'ok' };
};

export const withoutLatchable = (guards: RouteGuard[]): RouteGuard[] =>
  guards.filter((guard) => !guard.latchable);
