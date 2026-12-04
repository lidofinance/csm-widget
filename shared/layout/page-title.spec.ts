import { getPageTitle } from './page-title';

describe('getPageTitle', () => {
  it.each([
    ['/overview', {}, 'Overview'],
    ['/overview/[module]', { module: 'csm' }, 'Community Staking'],
    ['/overview/[module]', { module: 'curated-v2' }, 'Curated v2'],
    // before hydration a statically rendered page has no query yet
    ['/overview/[module]', {}, 'Overview'],
    ['/overview/[module]', { module: 'unknown' }, 'Overview'],
    ['/keys/submit', {}, 'Keys'],
    ['/settings/inbox', {}, 'Inbox Requests'],
    ['/settings/claimer', {}, 'Settings'],
    ['/operators', {}, 'My Operators'],
    ['/node-operators/[moduleId]/[operatorId]', {}, 'Operators'],
    ['/', {}, undefined],
    ['/overviews', {}, undefined],
  ])('%s %j → %s', (pathname, query, expected) => {
    expect(getPageTitle(pathname, query)).toBe(expected);
  });
});
