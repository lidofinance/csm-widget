import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';

export const PATH = {
  HOME: '/',

  OVERVIEW: '/overview',
  NODE_OPERATORS: '/node-operators',
  KEY_SUBMITTER: '/key-submitter',

  CSM: '/csm',

  CREATE: '/create',
  CREATE_0x01: '/create/0x01',
  CREATE_ICS: '/create/ics',
  CREATE_IDVTC: '/create/idvtc',
  CREATE_0x02: '/create/0x02',
  CREATE_CM: '/create/cm',

  KEYS: '/keys',
  KEYS_SUBMIT: '/keys/submit',
  KEYS_DELETE: '/keys/delete',
  KEYS_NORMALIZE: '/keys/normalize',

  BOND: '/bond',
  BOND_CLAIM: '/bond/claim',
  BOND_ADD: '/bond/add',
  BOND_UNLOCK: '/bond/unlock',

  SETTINGS: '/settings',
  SETTINGS_REWARDS_ADDRESS: '/settings/rewards-address',
  SETTINGS_MANAGER_ADDRESS: '/settings/manager-address',
  SETTINGS_CLAIMER: '/settings/claimer',
  SETTINGS_SPLITS: '/settings/splits',
  SETTINGS_INBOX: '/settings/inbox',
  SETTINGS_METADATA: '/settings/metadata',
  SETTINGS_GENERAL: '/settings/general',

  DELAYED_PENALTY: '/delayed-penalty',
  DELAYED_PENALTY_REPORT: '/delayed-penalty/report',
  DELAYED_PENALTY_CANCEL: '/delayed-penalty/cancel',

  TOP_UP_ALLOCATION: '/top-up-allocation',

  TYPE: '/type',
  TYPE_0X02: '/type/0x02',
  TYPE_ICS_CLAIM: '/type/ics-claim',
  TYPE_ICS_SYSTEM: '/type/ics-system',
  TYPE_ICS_APPLY: '/type/ics-apply',

  TYPE_IDVTC_DESCRIPTION: '/type/idvtc-description',
  TYPE_IDVTC_APPLY: '/type/idvtc-apply',
  TYPE_IDVTC_CLAIM: '/type/idvtc-claim',

  IDVTC_DKG: '/idvtc/dkg',
  IDVTC_MEMBERS: '/idvtc/members',

  SURVEYS: '/surveys',
  SURVEYS_CONTACTS: '/surveys/contacts',
  SURVEYS_EXPERIENCE: '/surveys/experience',
  SURVEYS_HOW_DID_YOU_LEARN_CSM: '/surveys/learn-csm',
  SURVEYS_SETUP: '/surveys/setup',
  SURVEYS_DELEGATES: '/surveys/delegates',
  SURVEYS_DELEGATOR: '/surveys/delegator',

  GROUP: '/group',

  MY_OPERATORS: '/operators',

  QA_CONFIG: '/qa-config',
} as const;

export type PATH = (typeof PATH)[keyof typeof PATH];

/** Protocol-level page of one node operator, keyed by staking module id as in the old operators widget */
export const getNodeOperatorPath = (
  moduleId: number | bigint | string,
  operatorId: number | bigint | string,
) => `${PATH.NODE_OPERATORS}/${moduleId}/${operatorId}`;

export const CREATE_PATH_BY_TYPE = {
  [OPERATOR_TYPE.CSM_DEF]: PATH.CREATE_0x01,
  [OPERATOR_TYPE.CSM_ICS]: PATH.CREATE_ICS,
  [OPERATOR_TYPE.CSM_IDVTC]: PATH.CREATE_IDVTC,
  [OPERATOR_TYPE.CSM2_DEF]: PATH.CREATE_0x02,
} as const;
