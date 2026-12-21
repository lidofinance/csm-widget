import { showRulesPass } from './show-rules-pass';

describe('showRulesPass', () => {
  const flags = {
    IS_NODE_OPERATOR: false,
    IS_MAINNET: true,
    HAS_WRAPPED_2026: false,
    IS_WRAPPED_2026_VISIBLE: true,
  };
  const check = (rule: string) => flags[rule as keyof typeof flags] ?? false;

  it('flat list is OR', () => {
    expect(showRulesPass(['IS_NODE_OPERATOR', 'IS_MAINNET'], check)).toBe(true);
  });

  it('nested list is AND (wrapped nav item needs both)', () => {
    expect(
      showRulesPass([['HAS_WRAPPED_2026', 'IS_WRAPPED_2026_VISIBLE']], check),
    ).toBe(false);
  });

  it('empty list passes', () => {
    expect(showRulesPass(undefined, check)).toBe(true);
  });
});
