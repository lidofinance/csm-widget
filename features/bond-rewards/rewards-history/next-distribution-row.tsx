import { Stack, Typography } from '@lidofinance/lido-app-ui';
import { useFrameInfo } from 'modules/web3';
import { FC } from 'react';
import { getDistributionLabel, getFrameRange } from './distribution-label';

export const NextDistributionRow: FC = () => {
  const { data: frame } = useFrameInfo();

  if (!frame) return null;

  return (
    <Stack
      direction="row"
      align="center"
      gap={6}
      wrap
      dataTestId={{ root: 'nextDistributionRow' }}
    >
      <Typography as="span" color="secondary">
        {getDistributionLabel(frame.nextReport)}
      </Typography>
      <Typography as="span" weight="medium" color="tertiary">
        {getFrameRange(frame)}
      </Typography>
    </Stack>
  );
};
