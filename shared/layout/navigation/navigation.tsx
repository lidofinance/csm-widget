import {
  IconBox,
  IconDashboard,
  Logo,
  Sidebar,
  SidebarGroup,
  SidebarItem,
} from '@lidofinance/lido-app-ui';
import { WIDGET_TITLE } from 'consts';
import { PATH } from 'consts/urls';
import {
  useAvailableOperators,
  useDappStatus,
  useModule,
  useSmVersionSupported,
} from 'modules/web3';
import { NodeOperatorContext } from 'modules/web3/operator-provider/node-operator-provider';
import { FC, memo, useContext } from 'react';
import { useInitialLoading, useRouterPath } from 'shared/hooks';
import { getIsActivePath } from 'utils';
import { OperatorSwitcher } from './operator-switcher';
import { useNavItems } from './use-nav-items';

const SidebarLogo: FC = () => (
  <Logo variant="full" product={WIDGET_TITLE} href={PATH.HOME} />
);

// Protocol-level pages: reachable with or without an active node operator
const ProtocolGroup: FC = () => {
  const pathname = useRouterPath();

  return (
    <SidebarGroup label="Protocol" data-testid="navBlockProtocol">
      <SidebarItem
        href={PATH.OVERVIEW}
        data-testid="navItem"
        icon={<IconDashboard />}
        active={getIsActivePath(pathname, PATH.OVERVIEW)}
      >
        Overview
      </SidebarItem>
      <SidebarItem
        href={PATH.NODE_OPERATORS}
        data-testid="navItem"
        icon={<IconBox />}
        active={getIsActivePath(pathname, PATH.NODE_OPERATORS)}
      >
        Operators
      </SidebarItem>
    </SidebarGroup>
  );
};

const ShellNavigation: FC = () => (
  <Sidebar logo={<SidebarLogo />}>
    <ProtocolGroup />
  </Sidebar>
);

const OperatorNavigation: FC = () => {
  const isLoading = useInitialLoading();
  const { module } = useModule();
  const { data: isSupported } = useSmVersionSupported(module);
  const { isSupportedChain } = useDappStatus();
  const { data: list } = useAvailableOperators();
  const routes = useNavItems();
  const pathname = useRouterPath();

  const isUpgrading = isSupported === false;
  const showItems = !isLoading && !isUpgrading;
  // operator queries against an upgrading module may stay pending through retries; don't hold the footer on them
  const showFooter =
    isSupportedChain && !!list?.length && (isUpgrading || !isLoading);

  return (
    <Sidebar
      logo={<SidebarLogo />}
      footer={!showFooter ? undefined : <OperatorSwitcher />}
    >
      <ProtocolGroup />
      {showItems && (
        <SidebarGroup label="My node operator" data-testid="navBlockMain">
          {routes.map(({ name, path, subPaths, icon, suffix }) => (
            <SidebarItem
              key={path + name}
              href={path}
              data-testid="navItem"
              icon={icon}
              active={getIsActivePath(pathname, path, subPaths)}
              trailing={suffix}
            >
              {name}
            </SidebarItem>
          ))}
        </SidebarGroup>
      )}
    </Sidebar>
  );
};

export const Navigation: FC = memo(() =>
  useContext(NodeOperatorContext) ? (
    <OperatorNavigation />
  ) : (
    <ShellNavigation />
  ),
);
