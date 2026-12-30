import { TryOtherNetwork } from 'features/welcome/try-other-network';
import { useSmStatus } from 'modules/web3';
import { usePqPause } from 'shared/hooks';
import { FC } from 'react';
import { BannerOperatorCustomAddresses } from './banner-operator-custom-addresses';
import { CreateOperatorButton } from './create-operator-button';
import { PausedBanner } from './paused-banner';
import { StarterPackSection } from './stacter-pack-section';

export const StarterPack: FC = () => {
  const { data: status } = useSmStatus();
  const isPqPause = usePqPause();

  let content = (
    <StarterPackSection>
      <CreateOperatorButton />
    </StarterPackSection>
  );

  if (isPqPause) {
    content = <StarterPackSection />;
  } else if (status?.isPaused) {
    content = <PausedBanner />;
  }

  return (
    <>
      <BannerOperatorCustomAddresses />
      {content}
      <TryOtherNetwork />
    </>
  );
};
