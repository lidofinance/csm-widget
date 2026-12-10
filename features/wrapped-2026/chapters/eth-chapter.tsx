import { FC } from 'react';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { formatEth, formatMultiplier } from '../logic/format';
import { StoryNav } from '../story/story-nav';
import { StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import { Metric } from './metric';
import type { ChapterProps } from './types';

export const EthChapter: FC<ChapterProps> = ({ operator }) => (
  <ChapterLayout art={CHAPTER_ART.eth} artEffect="crystal" nav={<StoryNav />}>
    <StoryTitle>{COPY.eth.title}</StoryTitle>
    <Metric
      size={100}
      value={formatEth(operator.rewardsWei)}
      label={
        COPY.eth.label +
        (operator.outperformanceX
          ? COPY.eth.outperforming(formatMultiplier(operator.outperformanceX))
          : '')
      }
    />
  </ChapterLayout>
);
