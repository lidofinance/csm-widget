import { Button, ButtonAsButtonProps } from '@lidofinance/lido-app-ui';
import { FC, PropsWithChildren } from 'react';

import { WithMatomoEvent } from 'utils';
import { useConnectWallet } from './use-connect-wallet';

export const Connect: FC<
  PropsWithChildren<WithMatomoEvent<ButtonAsButtonProps>>
> = ({ children, matomoEvent, onClick, ...rest }) => {
  const { handleClick } = useConnectWallet(matomoEvent);

  return (
    <Button onClick={handleClick} data-testid="connectBtn" {...rest}>
      {children ?? 'Connect wallet'}
    </Button>
  );
};
