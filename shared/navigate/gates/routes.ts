import { PATH } from 'consts/urls';
import type { ShowRule } from 'shared/hooks';

type Read = (rule: ShowRule) => boolean;
type Step = { to: (read: Read) => PATH | undefined; once?: true };

const need = (rule: ShowRule, otherwise: PATH = PATH.HOME): Step => ({
  to: (read) => (read(rule) ? undefined : otherwise),
});
const decide = (to: Step['to']): Step => ({ to });
/** Eligibility that flips after the page's own tx; skipped while latched */
const once = (step: Step): Step => ({ ...step, once: true });

const OPERATOR = need('IS_NODE_OPERATOR');
const CONNECTED = need('IS_CONNECTED_WALLET');
const FAMILY = need('IS_CSM_FAMILY_SCOPE');
const ROLE_OR_INBOX = [need('IS_NODE_OPERATOR', PATH.SETTINGS_INBOX)];
const CM_SETTINGS = need('IS_CM', PATH.SETTINGS);
const BOND_PAGE = [need('IS_NODE_OPERATOR', PATH.BOND_CLAIM)];
const TYPE_APPLY = [FAMILY, need('ICS_APPLY_ENABLED')];
const REPORTER = [CONNECTED, need('EL_DELAYED_PENALTY_REPORTER')];
const IDVTC_PAGE = [need('IS_NODE_OPERATOR', PATH.CREATE), need('IS_IDVTC')];
const createSteps = (rule: ShowRule) => [
  CONNECTED,
  once(need(rule, PATH.CREATE)),
];
const claimSteps = (rule: ShowRule, info: PATH) => [
  once(
    decide((read) =>
      read(rule) ? undefined : read('ICS_APPLY_ENABLED') ? info : PATH.HOME,
    ),
  ),
  need('IS_CSM'),
  OPERATOR,
];

// Ordered; read order is wait order. Steps may read only pending-gated or static flags. Unlisted pages are open
export const ROUTES: Partial<Record<PATH, Step[]>> = {
  [PATH.CSM]: [need('NOT_NODE_OPERATOR')],

  [PATH.CREATE]: [
    decide((read) => {
      if (read('IS_NODE_OPERATOR') && !read('CAN_CREATE')) return PATH.KEYS;
      if (read('HAS_APPLY_OPTIONS')) return undefined;
      const csm =
        read('CAN_CREATE_0X01') ||
        read('CAN_CREATE_ICS') ||
        read('CAN_CREATE_IDVTC') ||
        read('CAN_CREATE_0X02');
      // CM-only wallets have no Acknowledgement
      return read('CAN_CREATE_CM') && !csm ? PATH.CREATE_CM : undefined;
    }),
    CONNECTED,
    need('CAN_CREATE'),
  ],
  [PATH.CREATE_0x01]: createSteps('CAN_CREATE_0X01'),
  [PATH.CREATE_ICS]: createSteps('CAN_CREATE_ICS'),
  [PATH.CREATE_IDVTC]: createSteps('CAN_CREATE_IDVTC'),
  [PATH.CREATE_0x02]: createSteps('CAN_CREATE_0X02'),
  [PATH.CREATE_CM]: createSteps('CAN_CREATE_CM'),

  [PATH.KEYS]: [need('IS_NODE_OPERATOR', PATH.CREATE)],
  [PATH.KEYS_DELETE]: [need('IS_NODE_OPERATOR', PATH.CREATE)],
  [PATH.KEYS_SUBMIT]: [need('HAS_MANAGER_ROLE', PATH.KEYS)],
  [PATH.KEYS_NORMALIZE]: [OPERATOR, need('IS_CSM_FAMILY', PATH.KEYS)],

  [PATH.BOND]: BOND_PAGE,
  [PATH.BOND_ADD]: BOND_PAGE,
  [PATH.BOND_UNLOCK]: BOND_PAGE,
  [PATH.BOND_CLAIM]: [need('HAS_ANY_ROLE')],

  [PATH.SETTINGS]: ROLE_OR_INBOX,
  [PATH.SETTINGS_REWARDS_ADDRESS]: ROLE_OR_INBOX,
  [PATH.SETTINGS_MANAGER_ADDRESS]: ROLE_OR_INBOX,
  [PATH.SETTINGS_CLAIMER]: ROLE_OR_INBOX,
  [PATH.SETTINGS_SPLITS]: ROLE_OR_INBOX,
  [PATH.SETTINGS_INBOX]: [CONNECTED],
  [PATH.SETTINGS_GENERAL]: [CM_SETTINGS, OPERATOR, need('CAN_TOGGLE_TOP_UP')],
  [PATH.SETTINGS_METADATA]: [CM_SETTINGS, OPERATOR],

  [PATH.DELAYED_PENALTY]: [decide(() => PATH.DELAYED_PENALTY_REPORT)],
  [PATH.DELAYED_PENALTY_REPORT]: REPORTER,
  [PATH.DELAYED_PENALTY_CANCEL]: REPORTER,

  [PATH.TOP_UP_ALLOCATION]: [CONNECTED, need('EL_TOP_UP_ALLOCATION_ENABLER')],

  [PATH.MY_OPERATORS]: [OPERATOR],
  [PATH.GROUP]: [OPERATOR, need('IS_CM', PATH.MY_OPERATORS)],

  [PATH.IDVTC_DKG]: IDVTC_PAGE,
  [PATH.IDVTC_MEMBERS]: IDVTC_PAGE,

  [PATH.SURVEYS]: [need('IS_SURVEYS_ACTIVE')],

  [PATH.TYPE]: [
    decide((read) => {
      if (read('ICS_APPLY_ENABLED')) return undefined;
      if (read('CAN_CLAIM_ICS') && read('IS_NODE_OPERATOR')) {
        return PATH.TYPE_ICS_CLAIM;
      }
      if (read('CAN_CLAIM_IDVTC') && read('IS_NODE_OPERATOR')) {
        return PATH.TYPE_IDVTC_CLAIM;
      }
      return PATH.HOME;
    }),
    FAMILY,
  ],
  [PATH.TYPE_0X02]: [FAMILY],
  [PATH.TYPE_ICS_SYSTEM]: [FAMILY],
  [PATH.TYPE_IDVTC_DESCRIPTION]: [FAMILY],
  [PATH.TYPE_ICS_APPLY]: TYPE_APPLY,
  [PATH.TYPE_IDVTC_APPLY]: TYPE_APPLY,
  [PATH.TYPE_ICS_CLAIM]: claimSteps('CAN_CLAIM_ICS', PATH.TYPE_ICS_SYSTEM),
  [PATH.TYPE_IDVTC_CLAIM]: claimSteps(
    'CAN_CLAIM_IDVTC',
    PATH.TYPE_IDVTC_DESCRIPTION,
  ),
};

/** Pages with a `once` step keep rendering for the connected address after access was granted */
export const isLatched = (path: PATH | undefined): boolean =>
  !!path && !!ROUTES[path]?.some((step) => step.once);
