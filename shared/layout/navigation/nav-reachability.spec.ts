import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { PATH } from 'consts/urls';
import { filterByShowRules } from 'shared/hooks/filter-by-show-rules';
import type { ShowFlags } from 'shared/hooks';
import { resolveTerminal } from 'shared/navigate/gates/route-terminal';
import {
  buildStates,
  simulateLoad,
  trueFlags,
} from 'shared/navigate/gates/test-helpers';
import { NAV_ROUTES, NavRouteData } from './nav-routes';

const isVisible = (route: NavRouteData, flags: ShowFlags): boolean => {
  const moduleName = flags.IS_CSM
    ? MODULE_NAME.CSM
    : flags.IS_CSM_02
      ? MODULE_NAME.CSM_02
      : flags.IS_CM
        ? MODULE_NAME.CM
        : undefined;
  return filterByShowRules([route], flags, moduleName).length > 0;
};

const STATES = buildStates();

describe('nav items reach their page', () => {
  it('resolves every visible item to a page other than home', () => {
    const violations = new Set<string>();
    for (const flags of STATES) {
      for (const route of NAV_ROUTES) {
        if (!isVisible(route, flags)) continue;
        const terminal = resolveTerminal(route.path, flags);
        if (
          terminal.status !== 'ready' ||
          (terminal.path === PATH.HOME && route.path !== PATH.HOME)
        ) {
          violations.add(
            `${route.name} (${route.path}) -> ${terminal.status === 'ready' ? terminal.path : 'pending'} [${trueFlags(flags)}]`,
          );
        }
      }
    }
    expect([...violations].sort()).toEqual([]);
  });

  it('loads every visible item directly in at most one push', () => {
    const violations: string[] = [];
    for (const flags of STATES) {
      for (const route of NAV_ROUTES) {
        if (!isVisible(route, flags)) continue;
        const { looped, pushes } = simulateLoad(route.path, flags);
        if (looped || pushes > 1) {
          violations.push(`${route.name} [${trueFlags(flags)}]`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps every visible item inside its own section', () => {
    const escapes = new Set<string>();
    for (const flags of STATES) {
      for (const route of NAV_ROUTES) {
        if (!isVisible(route, flags)) continue;
        const terminal = resolveTerminal(route.path, flags);
        if (
          terminal.status === 'ready' &&
          terminal.path !== route.path &&
          !(route.subPaths ?? []).includes(terminal.path)
        ) {
          escapes.add(`${route.name} (${route.path}): lands ${terminal.path}`);
        }
      }
    }
    expect([...escapes].sort()).toEqual([]);
  });
});
