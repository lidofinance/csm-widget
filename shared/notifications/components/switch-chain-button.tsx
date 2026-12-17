import { Button } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { useSwitchChain } from 'wagmi';
import { useDappStatus } from 'modules/web3';
import { useChainName } from 'shared/hooks';

export const SwitchChainButton: FC = () => {
  const { chainId } = useDappStatus();
  const chainName = useChainName(true);
  const { mutate: switchChain, isPending } = useSwitchChain();

  return (
    <Button
      size="small"
      variant="primary"
      loading={isPending}
      onClick={() => switchChain({ chainId })}
    >
      Switch to {chainName}
    </Button>
  );
};
