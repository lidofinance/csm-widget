import { PATH } from 'consts/urls';
import { MODULE_PAGES } from 'features/module-overview/consts';
import { isOverviewModuleKey } from 'features/protocol-overview/api/normalize-overview';

// First prefix match wins, so a sub-section goes before its section.
// Names follow the navigation (use-nav-items.tsx) and the page titles.
const SECTION_TITLES: [prefix: string, title: string][] = [
  [PATH.OVERVIEW, 'Overview'],
  [PATH.NODE_OPERATORS, 'Operators'],
  [PATH.MY_OPERATORS, 'My Operators'],
  [PATH.GROUP, 'My Operators'],
  [PATH.KEY_SUBMITTER, 'Key submitter'],
  [PATH.KEYS, 'Keys'],
  [PATH.BOND, 'Bond & Rewards'],
  [PATH.SETTINGS_INBOX, 'Inbox Requests'],
  [PATH.SETTINGS, 'Settings'],
  [PATH.IDVTC_DKG, 'Settings'],
  [PATH.IDVTC_MEMBERS, 'Settings'],
  [PATH.SURVEYS, 'Surveys'],
  [PATH.CREATE, 'Create Operator'],
  [PATH.DELAYED_PENALTY, 'Delayed penalty'],
  [PATH.TOP_UP_ALLOCATION, 'Top-up allocation'],
  [PATH.TYPE, 'Operator Type'],
];

const isUnder = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/**
 * Page name for the tab title, or undefined where no section applies.
 * `pathname` is the Next route pattern (`/overview/[module]`), `query` its
 * params when known.
 */
export const getPageTitle = (
  pathname: string,
  query: Record<string, string | string[] | undefined>,
): string | undefined => {
  if (pathname === `${PATH.OVERVIEW}/[module]`) {
    const { module } = query;
    if (isOverviewModuleKey(module)) return MODULE_PAGES[module].title;
  }
  return SECTION_TITLES.find(([prefix]) => isUnder(pathname, prefix))?.[1];
};
