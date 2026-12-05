import { useDappStatus, useSmStatus } from 'modules/web3';
import { useModule, useNodeOperator } from 'modules/web3/operator-provider';
import { useOperatorsQuery } from 'modules/web3/operator-provider/use-operators-query';
import { useEffect } from 'react';
import { useConnection } from 'wagmi';
import { useAutoConnectPending } from './use-auto-connect-pending';

export const useInitialLoading = (externalLoading?: boolean) => {
  const { isConnecting, isReconnecting } = useConnection();
  const isAutoConnectPending = useAutoConnectPending();
  const { isAccountActive } = useDappStatus();
  const { module } = useModule();
  // no active operator → useSmStatus() has no target module and stays disabled forever
  const { isPending: isStatusLoading, error: statusError } = useSmStatus();
  const { isPending: isOperatorsLoading } = useNodeOperator();
  const { error: operatorsError } = useOperatorsQuery();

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
    isReconnecting,
    isAutoConnectPending,
    !!module && isStatusLoading,
    isAccountActive && isOperatorsLoading,
    externalLoading,
  ].some((i) => i === true);
};
