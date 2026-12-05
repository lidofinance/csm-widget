import { useEffect, useRef, useState } from 'react';
import { useConnection } from 'wagmi';

// Reef Knot reconnects the saved wallet only after its eager-connect check,
// storage reads and a 100ms delay. Until then wagmi reports 'disconnected',
// not 'reconnecting', and the gates would redirect as if there were no
// wallet. WalletConnect makes that window long enough to hit
const SAVED_CONNECTOR_KEY = 'wagmi.recentConnectorId';
const TERMS_KEY = 'reef-knot_accept-terms_n2';
// a reconnect that never starts must not hold the page forever
const SETTLE_TIMEOUT = 10_000;

const willAutoConnect = () => {
  try {
    return (
      !!localStorage.getItem(SAVED_CONNECTOR_KEY) &&
      localStorage.getItem(TERMS_KEY) === 'true'
    );
  } catch {
    return false;
  }
};

// Once per page load: a later disconnect is not a pending reconnect
let settled = false;

export const useAutoConnectPending = () => {
  const { status } = useConnection();
  const [pending, setPending] = useState(() => !settled && willAutoConnect());
  const started = useRef(false);

  useEffect(() => {
    if (!pending) return;
    if (status === 'connecting' || status === 'reconnecting') {
      started.current = true;
    }
    if (
      status === 'connected' ||
      (started.current && status === 'disconnected')
    ) {
      settled = true;
      setPending(false);
    }
  }, [pending, status]);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      settled = true;
      setPending(false);
    }, SETTLE_TIMEOUT);
    return () => clearTimeout(timer);
  }, [pending]);

  return pending;
};
