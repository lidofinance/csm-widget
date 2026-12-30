import { CHAINS } from '@lidofinance/lido-ethereum-sdk';
import { getConfig } from 'config';
import { isModuleCM } from 'consts/module';
import { FC } from 'react';
import { usePqPause } from 'shared/hooks';
import { TryCsmMainnet } from './try-csm-mainnet';
import { TryCsmTestnet } from './try-csm-testnet';

const { defaultChain } = getConfig();

export const TryOtherNetwork: FC = () => {
  const isMainnet = defaultChain === CHAINS.Mainnet;
  const isPqPause = usePqPause();

  if (isModuleCM) return null; // CM is not available on mainnet networks yet

  if (isMainnet) return <TryCsmTestnet />;

  // joining mainnet means registering, which is closed during the pause
  return isPqPause ? null : <TryCsmMainnet />;
};
