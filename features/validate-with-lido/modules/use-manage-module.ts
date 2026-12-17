import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { PATH } from 'consts/urls';
import { useCallback, useMemo } from 'react';
import { useOperatorSelection } from 'modules/web3';
import { useSwitchOperator } from 'shared/node-operator';

export const useManageModule = (modules: MODULE_NAME[]) => {
  const { operators: list, requestSelection } = useOperatorSelection();
  const switchOperator = useSwitchOperator(PATH.HOME);

  const operators = useMemo(
    () => list?.filter((item) => modules.includes(item.module)) ?? [],
    [list, modules],
  );

  const manage = useCallback(() => {
    if (operators.length === 1) {
      switchOperator(operators[0]);
    } else {
      requestSelection(modules);
    }
  }, [operators, modules, switchOperator, requestSelection]);

  return { hasOperators: operators.length > 0, manage };
};
