import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { useShareLimitPercentage, useTargetModule } from 'modules/web3';
import { FC } from 'react';
import { formatPercent } from 'utils';
import { ShortInlineLoader } from './short-inline-loader';

export const FaqShareLimit: FC = () => {
  const targetModule = useTargetModule();
  const { data, isPending } = useShareLimitPercentage(
    targetModule ?? MODULE_NAME.CSM,
  );

  return isPending ? <ShortInlineLoader /> : <>{formatPercent(data)}</>;
};
