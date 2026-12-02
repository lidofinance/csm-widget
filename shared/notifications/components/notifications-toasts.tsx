import { Button } from '@lidofinance/lido-app-ui';
import { FC, useState } from 'react';
import { useConnection } from 'wagmi';
import { useDappStatus } from 'modules/web3';
import { sliceToasts } from '../notifications-state';
import { useIsMobile } from '../use-is-mobile';
import {
  useNotifications,
  useOptionalNotifications,
} from '../use-notifications';
import { NotificationToast } from './notification-toast';
import { UnsupportedChainToast } from './unsupported-chain-toast';
import s from './styles.module.css';

const ToastsStack: FC = () => {
  const value = useNotifications();
  const isMobile = useIsMobile();
  const { isSupportedChain } = useDappStatus();
  const { chainId: walletChainId } = useConnection();
  const [dismissedFor, setDismissedFor] = useState<number>();
  const [wasSupported, setWasSupported] = useState(isSupportedChain);

  if (wasSupported !== isSupportedChain) {
    setWasSupported(isSupportedChain);
    if (isSupportedChain) setDismissedFor(undefined);
  }

  if (value.isDrawerOpen) return null;

  const showChain = !isSupportedChain && dismissedFor !== walletChainId;
  const limit = isMobile ? 1 : 3;
  const { shown, more } = sliceToasts(
    value.toastQueue,
    showChain ? limit - 1 : limit,
  );
  if (!showChain && shown.length === 0) return null;

  return (
    <div className={s.toastsAnchor}>
      <div className={s.toasts}>
        {showChain && (
          <UnsupportedChainToast
            onClose={() => setDismissedFor(walletChainId)}
            fluid={isMobile}
          />
        )}
        {shown.map((alert, i) => (
          <NotificationToast
            key={alert.id}
            alert={alert}
            role={!showChain && i === 0 ? undefined : 'status'}
            fluid={isMobile}
          />
        ))}
        {more > 0 && (
          <Button
            size="small"
            variant="subtle"
            onClick={() => value.setDrawerOpen(true)}
            data-testid="notificationsMore"
          >
            +{more} more
          </Button>
        )}
      </div>
    </div>
  );
};

export const NotificationsToasts: FC = () => {
  const value = useOptionalNotifications();
  return value ? <ToastsStack /> : null;
};
