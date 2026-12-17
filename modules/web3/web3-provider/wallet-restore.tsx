import {
  createContext,
  type FC,
  type PropsWithChildren,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  LS_KEY_RECONNECT_WALLET_ID,
  checkTermsAccepted,
  useReefKnotContext,
} from 'reef-knot';
import { type Config, useConfig, useConnection } from 'wagmi';

const RESTORE_TIMEOUT_MS = 3000;
const RESTORE_CAP_MS = 10_000;

const isPending = (status: string) =>
  status === 'reconnecting' || status === 'connecting';

const readJson = (key: string): unknown =>
  JSON.parse(window.localStorage.getItem(key) ?? 'null');

// wagmi storage is async; a sync answer avoids a loader flash for users with nothing saved
export const hasSavedWallet = (config: Pick<Config, 'storage'>) => {
  if (typeof window === 'undefined') return false;
  const prefix = config.storage?.key;
  if (prefix === undefined || !checkTermsAccepted()) return false;
  try {
    const walletId = readJson(`${prefix}.${LS_KEY_RECONNECT_WALLET_ID}`);
    return (
      !!readJson(`${prefix}.recentConnectorId`) &&
      typeof walletId === 'string' &&
      walletId !== ''
    );
  } catch {
    return false;
  }
};

const RestoringContext = createContext(false);

// TODO: once reef-knot ships `isAutoConnecting` (lidofinance/reef-knot#432), delete this file and gate useInitialLoading on
// `useReefKnotContext().isAutoConnecting || isConnecting || isReconnecting` (covers eagerConnect too)
export const WalletRestoreProvider: FC<PropsWithChildren> = ({ children }) => {
  const config = useConfig();
  const { autoConnect } = useReefKnotContext();
  const { status } = useConnection();
  const [restoring, setRestoring] = useState(
    () => !!autoConnect && status !== 'connected' && hasSavedWallet(config),
  );
  const started = useRef(isPending(status));

  useEffect(() => {
    if (isPending(status)) started.current = true;
    else if (started.current) setRestoring(false);
  }, [status]);

  useEffect(() => {
    if (!restoring) return;
    // reef-knot may skip reconnect (wallet gone) without any status change
    const skipTimer = setTimeout(() => {
      if (!started.current) setRestoring(false);
    }, RESTORE_TIMEOUT_MS);
    // a hung reconnect (e.g. WalletConnect relay down) must not block the app
    const capTimer = setTimeout(() => setRestoring(false), RESTORE_CAP_MS);
    return () => {
      clearTimeout(skipTimer);
      clearTimeout(capTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <RestoringContext.Provider value={restoring && status !== 'connected'}>
      {children}
    </RestoringContext.Provider>
  );
};

export const useWalletRestoring = () => useContext(RestoringContext);
