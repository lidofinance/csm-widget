import { PATH } from 'consts/urls';
import { ReactNode } from 'react';

import {
  IconDashboard,
  IconKeyRound,
  IconPlus,
  IconUser,
  IconWallet,
} from '@lidofinance/lido-app-ui';
import EthIcon from 'assets/icons/eth.svg?react';
import FileIcon from 'assets/icons/file.svg?react';
import GearIcon from 'assets/icons/gear.svg?react';
import HomeIcon from 'assets/icons/home.svg?react';
import MeterIcon from 'assets/icons/meter.svg?react';
import UsersIcon from 'assets/icons/users-round.svg?react';
import {
  CounterClaimType,
  CounterInvalidKeys,
  CounterInvites,
  CounterLockedBond,
  CounterMyOperators,
  CounterSurveys,
} from 'shared/counters';
import { ShowRuleProps, useFilterShowRules } from 'shared/hooks';
import { NAV_ROUTES, NavRouteName } from './nav-routes';

export type Route = ShowRuleProps & {
  name: string;
  path: PATH;
  icon: JSX.Element;
  subPaths?: PATH[];
  suffix?: ReactNode;
  colored?: boolean;
};

const presentation: Record<
  NavRouteName,
  { icon: JSX.Element; suffix?: ReactNode }
> = {
  'Validate with Lido': { icon: <HomeIcon /> },
  Dashboard: { icon: <IconDashboard /> },
  Keys: { icon: <IconKeyRound />, suffix: <CounterInvalidKeys /> },
  'Bond & Rewards': { icon: <IconWallet />, suffix: <CounterLockedBond /> },
  Settings: { icon: <GearIcon />, suffix: <CounterInvites /> },
  'My Operators': { icon: <UsersIcon />, suffix: <CounterMyOperators /> },
  Surveys: { icon: <FileIcon />, suffix: <CounterSurveys /> },
  'Create Operator': { icon: <IconPlus /> },
  'Inbox Requests': { icon: <GearIcon />, suffix: <CounterInvites /> },
  'Delayed penalty': { icon: <EthIcon /> },
  'Top-up allocation': { icon: <MeterIcon /> },
  'Operator Type': { icon: <IconUser />, suffix: <CounterClaimType /> },
};

const routes: Route[] = NAV_ROUTES.map((route) => ({
  ...route,
  ...presentation[route.name],
}));

export const useNavItems = () => useFilterShowRules(routes);
