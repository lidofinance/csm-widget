import { Button } from '@lidofinance/lido-ui';
import { MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import { PATH } from 'consts/urls';
import { FC } from 'react';
import { Stack } from 'shared/components';
import { Layout } from 'shared/layout';
import { LocalLink } from 'shared/navigate';
import styled, { css } from 'styled-components';
import { CardStage } from './card/interactive-card';
import { REVEAL_MS } from './card/interactive-card.styles';
import { COPY } from './copy';
import type { OperatorStats } from './data/types';
import { EASE, reducedMotion, rise } from './story/motion';

const afterLanding = (delayMs = 0) => css`
  animation: ${rise} 400ms ${EASE} ${REVEAL_MS + delayMs}ms both;

  ${reducedMotion(css`
    animation: none;
  `)}
`;

const Cta = styled.div`
  ${afterLanding(150)}
`;

const CardBox = styled.div`
  display: flex;
  justify-content: center;
  width: 100%;
`;

type Props = {
  operator: OperatorStats;
  hasOwnStory: boolean;
};

export const WrappedShareView: FC<Props> = ({ operator, hasOwnStory }) => (
  <Layout dummy="semi" pageName="wrapped-2026-share">
    <Stack direction="column" center gap="lg">
      <CardBox>
        <CardStage
          operator={operator}
          entrance="reveal"
          slotWidth="min(380px, calc(100vw - 48px))"
        />
      </CardBox>
      <Cta>
        <LocalLink
          href={hasOwnStory ? PATH.WRAPPED_2026 : PATH.HOME}
          matomoEvent={MATOMO_CLICK_EVENTS_TYPES.wrapped2026ShareCta}
        >
          <Button size="sm">
            {hasOwnStory ? COPY.share.ownCta : COPY.share.cta}
          </Button>
        </LocalLink>
      </Cta>
    </Stack>
  </Layout>
);
