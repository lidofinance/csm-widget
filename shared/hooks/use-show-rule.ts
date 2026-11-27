import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { useModule } from 'modules/web3';
import { useCallback, useContext, useMemo } from 'react';
import invariant from 'tiny-invariant';
import { evaluateShowRules } from 'utils/evaluate-show-rules';
import { ShowFlagsContext } from './show-flags-provider';

export type ShowRule =
  | 'IS_MAINNET'
  | 'IS_CONNECTED_WALLET'
  | 'NOT_NODE_OPERATOR'
  | 'IS_NODE_OPERATOR'
  | 'CAN_CREATE'
  | 'CAN_CREATE_0X01'
  | 'CAN_CREATE_ICS'
  | 'CAN_CREATE_IDVTC'
  | 'CAN_CREATE_0X02'
  | 'CAN_CREATE_CM'
  | 'HAS_KEYS'
  | 'HAS_INVITES'
  | 'HAS_MANAGER_ROLE'
  | 'HAS_REWARDS_ROLE'
  | 'HAS_CLAIMER_ROLE'
  | 'HAS_ANY_ROLE'
  | 'HAS_OWNER_ROLE'
  | 'HAS_LOCKED_BOND'
  | 'HAS_REFERRER'
  | 'EL_DELAYED_PENALTY_REPORTER'
  | 'EL_TOP_UP_ALLOCATION_ENABLER'
  | 'CAN_CLAIM_ICS'
  | 'CAN_CLAIM_IDVTC'
  | 'ICS_APPLY_ENABLED'
  | 'HAS_APPLY_OPTIONS'
  | 'IS_SURVEYS_ACTIVE'
  | 'IS_CSM'
  | 'IS_CSM_02'
  | 'IS_CSM_FAMILY'
  | 'IS_CSM_FAMILY_SCOPE'
  | 'IS_CM'
  | 'CAN_TOGGLE_TOP_UP'
  | 'IS_IDVTC';

export type ShowFlags = Record<ShowRule, boolean>;

/** `undefined` means the flag's data is still loading */
export type ShowFlagsState = Record<ShowRule, boolean | undefined>;

export const useShowFlagsState = (): ShowFlagsState => {
  const state = useContext(ShowFlagsContext);
  invariant(state, 'useShowFlagsState must be used within ShowFlagsProvider');
  return state;
};

export const useShowFlags = (): ShowFlags => {
  const state = useShowFlagsState();

  return useMemo(
    () =>
      Object.fromEntries(
        Object.entries(state).map(([rule, value]) => [rule, !!value]),
      ) as ShowFlags,
    [state],
  );
};

export const useShowRule = () => {
  const flags = useShowFlags();

  return useCallback(
    (condition: ShowRule): boolean => {
      return flags[condition];
    },
    [flags],
  );
};

export type ShowRuleProps = {
  showRules?: (ShowRule | ShowRule[])[];
  modules?: MODULE_NAME[];
};

export const useFilterShowRules = <T extends ShowRuleProps>(items: T[]) => {
  const state = useShowFlagsState();
  const { module } = useModule();

  return useMemo(() => {
    // Pending NOT_* stays visible so items don't pop in after the operator loads
    const check = (rule: ShowRule) => state[rule] ?? rule.startsWith('NOT_');

    return items
      .filter(
        ({ modules }) =>
          !modules || (module !== undefined && modules.includes(module)),
      )
      .filter(({ showRules }) => evaluateShowRules(showRules, check));
  }, [state, items, module]);
};
