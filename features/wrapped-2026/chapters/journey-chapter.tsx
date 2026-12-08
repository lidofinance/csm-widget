import { FC } from 'react';
import { plural } from 'utils/plural';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { formatInt } from '../logic/format';
import { StoryNav } from '../story/story-nav';
import { StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import { MetricPair } from './metric';
import type { ChapterProps } from './types';

export const JourneyChapter: FC<ChapterProps> = ({ operator }) => {
  const { queueDays, strikes } = operator;

  return (
    <ChapterLayout art={CHAPTER_ART.journey} nav={<StoryNav />}>
      <StoryTitle>{COPY.journey.title}</StoryTitle>
      <MetricPair
        metrics={[
          (queueDays ?? 0) > 0 && {
            size: 100,
            value: formatInt(queueDays ?? 0),
            label: plural({
              value: queueDays ?? 0,
              variants: COPY.journey.queueLabel,
            }),
          },
          strikes > 0 && {
            size: 100,
            value: formatInt(strikes),
            label: plural({
              value: strikes,
              variants: COPY.journey.strikesLabel,
            }),
          },
        ]}
      />
    </ChapterLayout>
  );
};
