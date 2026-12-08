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
  const { strikes } = operator;
  const queueDays = operator.queueDays ?? 0;

  return (
    <ChapterLayout art={CHAPTER_ART.journey} staggerSecond nav={<StoryNav />}>
      <StoryTitle>{COPY.journey.title}</StoryTitle>
      <MetricPair
        metrics={[
          queueDays > 0 && {
            size: 100,
            value: formatInt(queueDays),
            label: plural({
              value: queueDays,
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
