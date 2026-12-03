import { useCallback } from 'react';
import { useConnectionFlow, useDisconnect } from 'reef-knot';

import { MATOMO_CLICK_EVENTS_TYPES } from 'consts/matomo-click-events';
import { useDappStatus } from 'modules/web3';
import { trackMatomoEvent } from 'utils';

export const useConnectWallet = (
  matomoEvent: MATOMO_CLICK_EVENTS_TYPES = MATOMO_CLICK_EVENTS_TYPES.connectWallet,
) => {
  const { isSupportedChain, isWalletConnected } = useDappStatus();
  const { startConnection } = useConnectionFlow();
  const { disconnect } = useDisconnect();

  const handleClick = useCallback(() => {
    trackMatomoEvent(matomoEvent);

    if (isWalletConnected && !isSupportedChain) {
      disconnect?.();
    }
    void startConnection();
  }, [
    startConnection,
    disconnect,
    isSupportedChain,
    isWalletConnected,
    matomoEvent,
  ]);

  return { handleClick };
};
