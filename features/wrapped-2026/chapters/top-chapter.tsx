import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { topBucket } from '../logic/chapters';
import { StoryNav } from '../story/story-nav';
import { StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import type { ChapterProps } from './types';

const Accent = styled.span`
  color: #d6ecff;
`;

const Description = styled.p`
  margin: 0;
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

export const TopChapter: FC<ChapterProps> = ({ operator }) => {
  const bucket = topBucket(operator.performancePercentile);
  if (bucket === null) return null;

  return (
    <ChapterLayout art={CHAPTER_ART.top} artEffect="crystal" nav={<StoryNav />}>
      <StoryTitle $size={56}>
        {COPY.top.titleLead} <Accent>{COPY.top.title(bucket)}</Accent>
      </StoryTitle>
      <Description>{COPY.top.description(bucket)}</Description>
    </ChapterLayout>
  );
};
