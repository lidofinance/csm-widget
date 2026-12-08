import { FC } from 'react';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { MetricLabel, StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';

export const NoDataChapter: FC = () => (
  <ChapterLayout art={CHAPTER_ART.cover} nav={null}>
    <StoryTitle>{COPY.noData.title}</StoryTitle>
    <MetricLabel>{COPY.noData.subtitle}</MetricLabel>
  </ChapterLayout>
);
