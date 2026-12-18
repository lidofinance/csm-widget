import { FC } from 'react';
import { TYPE_ART } from '../assets';
import { TYPE_COPY } from '../copy';
import { formatInt, formatRate } from '../logic/format';
import { StoryNav } from '../story/story-nav';
import { StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import { MetricPair } from './metric';
import type { ChapterProps } from './types';

export const TypeChapter: FC<ChapterProps> = ({ network, operator }) => {
  const type = operator.operatorType;
  if (!type) return null;
  const { operators, acceptanceRatePct } = network[type];

  return (
    <ChapterLayout art={TYPE_ART[type]} artEffect="emblem" nav={<StoryNav />}>
      <StoryTitle>{TYPE_COPY[type].title}</StoryTitle>
      <MetricPair
        metrics={[
          {
            size: 80,
            value: formatInt(operators ?? 0),
            label: TYPE_COPY[type].operatorsLabel,
          },
          acceptanceRatePct !== null && {
            size: 80,
            value: formatRate(acceptanceRatePct),
            label: TYPE_COPY[type].rateLabel,
          },
        ]}
      />
    </ChapterLayout>
  );
};
