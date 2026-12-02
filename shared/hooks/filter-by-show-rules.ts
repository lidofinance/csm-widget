import type { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { evaluateShowRules } from 'utils/evaluate-show-rules';
import type { ShowFlagsState, ShowRule, ShowRuleProps } from './use-show-rule';

/** Negative rules stay visible while pending so items don't pop in after the operator loads */
export const OPTIMISTIC_WHILE_PENDING: ShowRule[] = ['NOT_NODE_OPERATOR'];

export const filterByShowRules = <T extends ShowRuleProps>(
  items: T[],
  state: ShowFlagsState,
  module: MODULE_NAME | undefined,
): T[] => {
  const check = (rule: ShowRule) =>
    state[rule] ?? OPTIMISTIC_WHILE_PENDING.includes(rule);

  return items
    .filter(
      ({ modules }) =>
        !modules || (module !== undefined && modules.includes(module)),
    )
    .filter(({ showRules }) => evaluateShowRules(showRules, check));
};
