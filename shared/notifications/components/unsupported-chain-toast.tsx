import { Toast } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { useChainName } from 'shared/hooks';
import { SwitchChainButton } from './switch-chain-button';

type Props = {
  onClose: () => void;
  fluid?: boolean;
};

export const UnsupportedChainToast: FC<Props> = ({ onClose, fluid }) => {
  const chainName = useChainName(true);

  return (
    <Toast
      status="default"
      title="Unsupported chain"
      actions={<SwitchChainButton />}
      onClose={onClose}
      fluid={fluid}
      dataTestId={{ root: 'unsupportedChainBanner' }}
    >
      Please switch to {chainName} in your wallet
    </Toast>
  );
};
