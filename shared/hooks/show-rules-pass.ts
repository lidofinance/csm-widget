import type { ShowRule } from './use-show-rule';

export const showRulesPass = <R extends string = ShowRule>(
  rules: (R | R[])[] | undefined,
  check: (rule: R) => boolean,
): boolean =>
  !rules?.length ||
  rules.some((rule) => (Array.isArray(rule) ? rule.every(check) : check(rule)));
