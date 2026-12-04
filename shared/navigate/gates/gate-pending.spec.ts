import { isProtocolPagePath } from './gate-pending';

describe('isProtocolPagePath', () => {
  it.each([
    ['/overview', true],
    ['/overview/[module]', true],
    ['/overview/csm', true],
    ['/overviews', false],
    ['/', false],
    ['/keys', false],
  ])('%s → %s', (pathname, expected) => {
    expect(isProtocolPagePath(pathname)).toBe(expected);
  });
});
