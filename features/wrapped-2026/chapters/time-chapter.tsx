import { FC } from 'react';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { formatInt } from '../logic/format';
import { StoryNav } from '../story/story-nav';
import { StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import { Metric } from './metric';
import type { ChapterProps } from './types';

export const TimeChapter: FC<ChapterProps> = ({ operator }) => (
  <ChapterLayout art={CHAPTER_ART.time} artEffect="drift" nav={<StoryNav />}>
    <StoryTitle>{COPY.time.title}</StoryTitle>
    <Metric
      size={140}
      value={formatInt(operator.activeDays)}
      label={COPY.time.label}
    />
  </ChapterLayout>
);
