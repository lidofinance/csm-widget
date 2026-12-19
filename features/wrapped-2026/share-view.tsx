import { MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import { PATH } from 'consts/urls';
import { FC } from 'react';
import { Layout } from 'shared/layout';
import { LocalLink } from 'shared/navigate';
import styled, { css } from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { CardStage } from './card/interactive-card';
import { REVEAL_MS } from './card/interactive-card.styles';
import { ChapterLayout } from './chapters/chapter-layout';
import { CardSlot } from './chapters/collectible-chapter.styles';
import { COPY } from './copy';
import type { OperatorStats } from './data/types';
import { EASE, reducedMotion, rise } from './story/motion';
import { ScaledStoryFrame } from './story/scaled-story-frame';
import { MetricLabel, StoryTitle, pillButton } from './story/styles';

const afterLanding = (delayMs = 0) => css`
  animation: ${rise} 400ms ${EASE} ${REVEAL_MS + delayMs}ms both;

  ${reducedMotion(css`
    animation: none;
  `)}
`;

const CtaSlot = styled.div`
  display: flex;

  ${NAV_MOBILE_MEDIA} {
    position: absolute;
    left: 27px;
    right: 27px;
    bottom: clamp(14px, calc(var(--story-h) * 0.035), 25px);
  }
`;

const CtaLink = styled(LocalLink)`
  ${pillButton}
  text-decoration: none;

  &&,
  &&:visited,
  &&:hover {
    color: #000;
  }
  ${afterLanding(150)}
`;

type Props = {
  operator: OperatorStats;
  hasOwnStory: boolean;
};

export const WrappedShareView: FC<Props> = ({ operator, hasOwnStory }) => (
  <Layout dummy="semi" pageName="wrapped-2026-share" hideAlerts>
    <ScaledStoryFrame data-entering>
      <ChapterLayout
        variant="tall"
        artNode={
          <CardSlot>
            <CardStage operator={operator} entrance="reveal" />
          </CardSlot>
        }
        nav={
          <CtaSlot>
            <CtaLink
              href={hasOwnStory ? PATH.WRAPPED_2026 : PATH.HOME}
              matomoEvent={MATOMO_CLICK_EVENTS_TYPES.wrapped2026ShareCta}
            >
              {hasOwnStory ? COPY.share.ownCta : COPY.share.cta}
            </CtaLink>
          </CtaSlot>
        }
      >
        <StoryTitle $size={64}>{COPY.share.title}</StoryTitle>
        <MetricLabel>
          {hasOwnStory ? COPY.share.ownText : COPY.share.text}
        </MetricLabel>
      </ChapterLayout>
    </ScaledStoryFrame>
  </Layout>
);
