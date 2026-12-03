// OR-of-ANDs: an entry passes when it has no rules, or any bare rule / every rule of an AND-group holds.
export const evaluateShowRules = <R extends string>(
  showRules: (R | R[])[] | undefined,
  check: (rule: R) => boolean,
): boolean =>
  !showRules?.length ||
  showRules.some((rule) =>
    Array.isArray(rule) ? rule.every(check) : check(rule),
  );
