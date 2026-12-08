import { FC } from 'react';
import { plural } from 'utils/plural';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { formatInt } from '../logic/format';
import { StoryNav } from '../story/story-nav';
import { StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import { Metric } from './metric';
import type { ChapterProps } from './types';

export const BlocksChapter: FC<ChapterProps> = ({ operator }) => (
  <ChapterLayout art={CHAPTER_ART.blocks} artEffect="block" nav={<StoryNav />}>
    <StoryTitle>{COPY.blocks.title}</StoryTitle>
    <Metric
      size={140}
      value={formatInt(operator.blocksProposed)}
      label={plural({
        value: operator.blocksProposed,
        variants: COPY.blocks.label,
      })}
    />
  </ChapterLayout>
);
