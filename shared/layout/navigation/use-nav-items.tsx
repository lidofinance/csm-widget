import { CSM_FAMILY_MODULES, MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import { PATH } from 'consts/urls';
import { ReactNode } from 'react';

import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { Eth as EthIcon, Plus as PlusIcon } from '@lidofinance/lido-ui';
import DashboardIcon from 'assets/icons/dashboard.svg?react';
import DvtIcon from 'assets/icons/file-2.svg?react';
import FileIcon from 'assets/icons/file.svg?react';
import GiftIcon from 'assets/icons/gift.svg?react';
import GearIcon from 'assets/icons/gear.svg?react';
import HomeIcon from 'assets/icons/home.svg?react';
import KeyIcon from 'assets/icons/key.svg?react';
import MeterIcon from 'assets/icons/meter.svg?react';
import UserIcon from 'assets/icons/user.svg?react';
import UsersIcon from 'assets/icons/users-round.svg?react';
import WalletIcon from 'assets/icons/wallet.svg?react';
import {
  CounterClaimType,
  CounterInvalidKeys,
  CounterInvites,
  CounterLockedBond,
  CounterMyOperators,
  CounterSurveys,
} from 'shared/counters';
import { ShowRuleProps, useFilterShowRules } from 'shared/hooks';

export type Route = ShowRuleProps & {
  name: string;
  path: PATH;
  icon: JSX.Element;
  subPaths?: PATH[];
  suffix?: ReactNode;
  colored?: boolean;
  matomoEvent?: MATOMO_CLICK_EVENTS_TYPES;
};

const routes: Route[] = [
  {
    name: 'Main',
    path: PATH.HOME,
    icon: <HomeIcon />,
    showRules: ['NOT_NODE_OPERATOR'],
    modules: [MODULE_NAME.CSM],
  },
  {
    name: 'Dashboard',
    path: PATH.HOME,
    icon: <DashboardIcon />,
    showRules: ['HAS_ANY_ROLE'],
  },
  {
    name: 'Create Operator',
    path: PATH.CREATE,
    icon: <PlusIcon />,
    subPaths: [
      PATH.CREATE_0x01,
      PATH.CREATE_ICS,
      PATH.CREATE_IDVTC,
      PATH.CREATE_0x02,
    ],
    showRules: ['CAN_CREATE'],
  },
  {
    name: 'Keys',
    path: PATH.KEYS,
    icon: <KeyIcon />,
    subPaths: [
      PATH.KEYS_SUBMIT,
      PATH.KEYS_REMOVE,
      PATH.KEYS_EJECT,
      PATH.KEYS_EXIT,
      PATH.KEYS_VIEW,
    ],
    showRules: ['IS_NODE_OPERATOR'],
    suffix: <CounterInvalidKeys />,
  },
  {
    name: 'Monitoring',
    path: PATH.MONITORING,
    icon: <MeterIcon />,
    showRules: ['IS_NODE_OPERATOR'],
  },
  {
    name: 'Bond & Rewards',
    path: PATH.BOND,
    icon: <WalletIcon />,
    subPaths: [PATH.BOND_ADD, PATH.BOND_CLAIM, PATH.BOND_UNLOCK],
    showRules: ['HAS_ANY_ROLE'],
    suffix: <CounterLockedBond />,
  },
  {
    name: 'Settings',
    path: PATH.SETTINGS,
    icon: <GearIcon />,
    subPaths: [
      PATH.SETTINGS_REWARDS_ADDRESS,
      PATH.SETTINGS_MANAGER_ADDRESS,
      PATH.SETTINGS_CLAIMER,
      PATH.SETTINGS_SPLITS,
      PATH.SETTINGS_INBOX,
      PATH.SETTINGS_METADATA,
      PATH.SETTINGS_GENERAL,
    ],
    showRules: ['IS_NODE_OPERATOR'],
    suffix: <CounterInvites />,
  },
  {
    name: 'Inbox Requests',
    path: PATH.SETTINGS_INBOX,
    icon: <GearIcon />,
    showRules: [
      ['HAS_INVITES', 'NOT_NODE_OPERATOR'],
      ['HAS_INVITES', 'HAS_CLAIMER_ROLE'],
    ],
    suffix: <CounterInvites />,
  },
  {
    name: 'Delayed penalty',
    path: PATH.DELAYED_PENALTY,
    icon: <EthIcon />,
    subPaths: [PATH.DELAYED_PENALTY_REPORT, PATH.DELAYED_PENALTY_CANCEL],
    showRules: ['EL_DELAYED_PENALTY_REPORTER'],
  },
  {
    name: 'Top-up allocation',
    path: PATH.TOP_UP_ALLOCATION,
    icon: <MeterIcon />,
    showRules: ['EL_TOP_UP_ALLOCATION_ENABLER'],
  },
  {
    name: 'Surveys',
    path: PATH.SURVEYS,
    icon: <FileIcon />,
    showRules: ['IS_SURVEYS_ACTIVE'],
    suffix: <CounterSurveys />,
  },
  {
    name: 'Operator Type',
    path: PATH.TYPE,
    icon: <UserIcon />,
    subPaths: [
      PATH.TYPE_ICS_SYSTEM,
      PATH.TYPE_ICS_APPLY,
      PATH.TYPE_ICS_PARAMETERS,
      PATH.TYPE_ICS_CLAIM,
      PATH.TYPE_IDVTC_DESCRIPTION,
      PATH.TYPE_IDVTC_APPLY,
      PATH.TYPE_IDVTC_PARAMETERS,
      PATH.TYPE_IDVTC_CLAIM,
      PATH.TYPE_PARAMETERS,
    ],
    showRules: ['CAN_CLAIM_ICS', 'CAN_CLAIM_IDVTC', 'ICS_APPLY_ENABLED'],
    suffix: <CounterClaimType />,
  },
  {
    name: 'Wrapped',
    path: PATH.WRAPPED_2026,
    icon: <GiftIcon />,
    showRules: [['IS_NODE_OPERATOR', 'IS_MAINNET', 'IS_WRAPPED_2026_VISIBLE']],
    modules: CSM_FAMILY_MODULES,
    colored: true,
    matomoEvent: MATOMO_CLICK_EVENTS_TYPES.wrapped2026NavClick,
  },
  {
    name: 'My operators',
    path: PATH.MY_OPERATORS,
    icon: <UsersIcon />,
    showRules: ['IS_NODE_OPERATOR'],
    modules: CSM_FAMILY_MODULES,
    suffix: <CounterMyOperators />,
  },
  {
    name: 'DVT',
    path: PATH.IDVTC_DKG,
    icon: <DvtIcon />,
    subPaths: [PATH.IDVTC_MEMBERS],
    showRules: ['IS_IDVTC'],
  },
];

export const useNavItems = () => useFilterShowRules(routes);
