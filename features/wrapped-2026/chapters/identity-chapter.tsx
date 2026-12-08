import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { IDENTITY_ART } from '../assets';
import { IDENTITY_TITLE_SIZE } from '../card/card-themes';
import { COPY, IDENTITY_COPY } from '../copy';
import { EASE, rise } from '../story/motion';
import { StoryNav } from '../story/story-nav';
import { MetricValue } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import type { ChapterProps } from './types';

const Label = styled.div`
  font-weight: 600;
  font-size: 24px;
  line-height: 1.4;
  letter-spacing: 0.5px;
  color: #f9faff;

  [data-entering] & {
    animation: ${rise} 560ms ${EASE} 225ms both;
  }

  ${NAV_MOBILE_MEDIA} {
    font-size: 17px;
    line-height: 24px;
    letter-spacing: 0.17px;
    text-align: center;
  }
`;

const Title = styled(MetricValue)`
  width: 416px;
  max-width: 100%;
  letter-spacing: -2.6px;
  text-transform: uppercase;

  ${NAV_MOBILE_MEDIA} {
    width: 100%;
    font-size: 38px;
    line-height: 38px;
    letter-spacing: -1.52px;
  }
`;

const Copy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;

  ${NAV_MOBILE_MEDIA} {
    gap: 14px;
    align-items: center;
  }
`;

const Tagline = styled.p`
  margin: 0;

  [data-entering] & {
    animation: ${rise} 550ms ${EASE} 300ms both;
  }

  font-weight: 600;
  font-size: 24px;
  line-height: 1.4;
  letter-spacing: -1px;

  ${NAV_MOBILE_MEDIA} {
    font-size: 17px;
    line-height: 20px;
    letter-spacing: -0.34px;
    text-align: center;
  }
`;

export const IdentityChapter: FC<ChapterProps> = ({ operator }) => {
  const { identity } = operator;
  const { title, tagline } = IDENTITY_COPY[identity];

  return (
    <ChapterLayout
      art={IDENTITY_ART[identity]}
      artEffect="heart"
      nav={<StoryNav />}
    >
      <Label>{COPY.identity.label}</Label>
      <Copy>
        <Title $size={IDENTITY_TITLE_SIZE[identity]}>{title}</Title>
        <Tagline>{tagline}</Tagline>
      </Copy>
    </ChapterLayout>
  );
};
