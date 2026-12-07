import { useDappStatus, useSmStatus, useWalletRestoring } from 'modules/web3';
import { useModule, useNodeOperator } from 'modules/web3/operator-provider';
import { useAvailableOperators } from 'modules/web3/operator-provider/use-available-operators';
import { useEffect } from 'react';
import { useConnection } from 'wagmi';

export const useInitialLoading = (externalLoading?: boolean) => {
  const { isConnecting } = useConnection();
  const isRestoring = useWalletRestoring();
  const { isAccountActive } = useDappStatus();
  const { module } = useModule();
  // no active operator → useSmStatus() has no target module and stays disabled forever
  const { isPending: isStatusLoading, error: statusError } = useSmStatus();
  const { isPending: isOperatorsLoading } = useNodeOperator();
  const { error: operatorsError } = useAvailableOperators();

  useEffect(() => {
    if (statusError) {
      console.warn('CSM status loading error:', statusError);
    }
  }, [statusError]);

  useEffect(() => {
    if (operatorsError) {
      console.warn('Node operators loading error:', operatorsError);
    }
  }, [operatorsError]);

  return [
    isConnecting,
    isRestoring,
    !!module && isStatusLoading,
    isAccountActive && isOperatorsLoading,
    externalLoading,
  ].some((i) => i === true);
};
