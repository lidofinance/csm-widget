import { PATH } from 'consts/urls';
import type { ShowRuleProps } from 'shared/hooks';

export type NavRouteName =
  | 'Validate with Lido'
  | 'Dashboard'
  | 'Keys'
  | 'Bond & Rewards'
  | 'Settings'
  | 'My Operators'
  | 'Surveys'
  | 'Create Operator'
  | 'Inbox Requests'
  | 'Delayed penalty'
  | 'Top-up allocation'
  | 'Operator Type';

export type NavRouteData = ShowRuleProps & {
  name: NavRouteName;
  path: PATH;
  subPaths?: PATH[];
};

export const NAV_ROUTES: NavRouteData[] = [
  {
    name: 'Validate with Lido',
    path: PATH.HOME,
    subPaths: [PATH.CSM],
    showRules: ['NOT_NODE_OPERATOR'],
  },
  {
    name: 'Dashboard',
    path: PATH.HOME,
    showRules: ['HAS_ANY_ROLE'],
  },
  {
    name: 'Keys',
    path: PATH.KEYS,
    subPaths: [PATH.KEYS_SUBMIT, PATH.KEYS_DELETE, PATH.KEYS_NORMALIZE],
    showRules: ['IS_NODE_OPERATOR'],
  },
  {
    name: 'Bond & Rewards',
    path: PATH.BOND,
    subPaths: [PATH.BOND_ADD, PATH.BOND_CLAIM, PATH.BOND_UNLOCK],
    showRules: ['HAS_ANY_ROLE'],
  },
  {
    name: 'Settings',
    path: PATH.SETTINGS,
    subPaths: [
      PATH.SETTINGS_REWARDS_ADDRESS,
      PATH.SETTINGS_MANAGER_ADDRESS,
      PATH.SETTINGS_CLAIMER,
      PATH.SETTINGS_SPLITS,
      PATH.SETTINGS_INBOX,
      PATH.SETTINGS_METADATA,
      PATH.SETTINGS_GENERAL,
      PATH.IDVTC_DKG,
      PATH.IDVTC_MEMBERS,
    ],
    showRules: ['IS_NODE_OPERATOR'],
  },
  {
    name: 'My Operators',
    path: PATH.MY_OPERATORS,
    subPaths: [PATH.GROUP],
    showRules: ['IS_NODE_OPERATOR'],
  },
  {
    name: 'Surveys',
    path: PATH.SURVEYS,
    showRules: ['IS_SURVEYS_ACTIVE'],
  },
  {
    name: 'Create Operator',
    path: PATH.CREATE,
    subPaths: [
      PATH.CREATE_0x01,
      PATH.CREATE_ICS,
      PATH.CREATE_IDVTC,
      PATH.CREATE_0x02,
      PATH.CREATE_CM,
    ],
    showRules: ['CAN_CREATE'],
  },
  {
    name: 'Inbox Requests',
    path: PATH.SETTINGS_INBOX,
    showRules: [
      ['HAS_INVITES', 'NOT_NODE_OPERATOR'],
      ['HAS_INVITES', 'HAS_CLAIMER_ROLE'],
    ],
  },
  {
    name: 'Delayed penalty',
    path: PATH.DELAYED_PENALTY,
    subPaths: [PATH.DELAYED_PENALTY_REPORT, PATH.DELAYED_PENALTY_CANCEL],
    showRules: ['EL_DELAYED_PENALTY_REPORTER'],
  },
  {
    name: 'Top-up allocation',
    path: PATH.TOP_UP_ALLOCATION,
    showRules: ['EL_TOP_UP_ALLOCATION_ENABLER'],
  },
  {
    name: 'Operator Type',
    path: PATH.TYPE,
    subPaths: [
      PATH.TYPE_0X02,
      PATH.TYPE_ICS_SYSTEM,
      PATH.TYPE_ICS_APPLY,
      PATH.TYPE_ICS_CLAIM,
      PATH.TYPE_IDVTC_DESCRIPTION,
      PATH.TYPE_IDVTC_APPLY,
      PATH.TYPE_IDVTC_CLAIM,
    ],
    showRules: [
      'CAN_CLAIM_ICS',
      'CAN_CLAIM_IDVTC',
      ['IS_CSM_FAMILY_SCOPE', 'ICS_APPLY_ENABLED'],
    ],
  },
];
