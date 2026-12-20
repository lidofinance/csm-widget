import { FC } from 'react';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { formatInt } from '../logic/format';
import { CountChapter } from './count-chapter';
import type { ChapterProps } from './types';

export const TimeChapter: FC<ChapterProps> = ({ operator }) => (
  <CountChapter
    art={CHAPTER_ART.time}
    artEffect="drift"
    title={COPY.time.title}
    value={formatInt(operator.activeDays)}
    label={COPY.time.label}
  />
);
