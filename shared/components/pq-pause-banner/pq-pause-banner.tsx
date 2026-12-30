import { useDappStatus, useNodeOperator } from 'modules/web3';
import { FC } from 'react';
import { usePqPause } from 'shared/hooks/use-pq-pause';
import { useConnection } from 'wagmi';

import { Banner } from '../banner';
import { BannerHeader } from '../banner/styles';
import {
  PqPauseAccordionStyled,
  PqPauseBannerStyled,
  PqPauseLayoutSlot,
} from './styles';
import { NewOperatorText, OperatorText, PAUSE_TITLE } from './texts';

type PauseNoticeProps = { forOperator?: boolean };

export const PqPauseNotice: FC<PauseNoticeProps> = ({ forOperator }) => (
  <PqPauseBannerStyled data-testid="pqPauseBanner">
    <Banner variant="wary-dangerous" title={PAUSE_TITLE}>
      {forOperator ? <OperatorText /> : <NewOperatorText />}
    </Banner>
  </PqPauseBannerStyled>
);

const PqPauseFoldedNotice: FC = () => (
  <PqPauseAccordionStyled
    data-testid="pqPauseBannerFolded"
    summary="CSM is temporarily paused. Action required."
  >
    <BannerHeader>{PAUSE_TITLE}</BannerHeader>
    <OperatorText />
  </PqPauseAccordionStyled>
);

/** Page-top notice: folded for operators, the short text for everyone else. */
export const PqPauseBanner: FC = () => {
  const { isConnecting } = useConnection();
  const { isAccountActive } = useDappStatus();
  const { nodeOperator, isPending } = useNodeOperator();
  const isPqPause = usePqPause();

  // wait for the operator, so the wrong variant never flashes
  if (!isPqPause || isConnecting || (isAccountActive && isPending)) return null;

  return (
    <PqPauseLayoutSlot>
      {isAccountActive && nodeOperator ? (
        <PqPauseFoldedNotice />
      ) : (
        <PqPauseNotice />
      )}
    </PqPauseLayoutSlot>
  );
};
