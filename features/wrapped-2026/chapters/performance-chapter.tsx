import { FC } from 'react';
import { COPY } from '../copy';
import { formatBp, monthName } from '../logic/format';
import { StoryNav } from '../story/story-nav';
import { StoryTitle } from '../story/styles';
import { CalendarRing } from './calendar-ring';
import { ChapterLayout } from './chapter-layout';
import { MetricPair } from './metric';
import type { ChapterProps } from './types';

export const PerformanceChapter: FC<ChapterProps> = ({ operator }) => {
  const { avgPerformanceBp, monthlyPerformanceBp, bestMonth } = operator;
  const bestBp =
    bestMonth !== null ? monthlyPerformanceBp[bestMonth - 1] : null;

  return (
    <ChapterLayout
      artNode={<CalendarRing monthly={monthlyPerformanceBp} best={bestMonth} />}
      nav={<StoryNav />}
    >
      <StoryTitle>{COPY.performance.title}</StoryTitle>
      <MetricPair
        stacked
        metrics={[
          avgPerformanceBp !== null && {
            size: 60,
            value: formatBp(avgPerformanceBp),
            label: COPY.performance.avgLabel,
          },
          bestMonth !== null &&
            bestBp !== null &&
            bestBp !== undefined && {
              size: 60,
              value: formatBp(bestBp),
              label: COPY.performance.bestLabel(monthName(bestMonth)),
            },
        ]}
      />
    </ChapterLayout>
  );
};
