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

export const KeysChapter: FC<ChapterProps> = ({ operator }) => (
  <ChapterLayout art={CHAPTER_ART.keys} artEffect="key" nav={<StoryNav />}>
    <StoryTitle>{COPY.keys.title}</StoryTitle>
    <Metric
      size={140}
      value={formatInt(operator.keysUploaded)}
      label={plural({
        value: operator.keysUploaded,
        variants: COPY.keys.label,
      })}
    />
  </ChapterLayout>
);
