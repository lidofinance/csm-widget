import { clearCachedOperator } from 'modules/web3';
import { useCallback } from 'react';
import { useDisconnect } from 'reef-knot';
import { useConnection } from 'wagmi';

/** Disconnects and forgets the address' cached operator (on any chain), so reconnecting re-prompts the selection */
export const useDisconnectWallet = () => {
  const { disconnect } = useDisconnect();
  const { address } = useConnection();

  return useCallback(() => {
    if (address) clearCachedOperator(address);
    disconnect?.();
  }, [disconnect, address]);
};
