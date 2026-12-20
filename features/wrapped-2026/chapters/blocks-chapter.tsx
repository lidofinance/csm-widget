import { FC } from 'react';
import { plural } from 'utils/plural';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { formatInt } from '../logic/format';
import { CountChapter } from './count-chapter';
import type { ChapterProps } from './types';

export const BlocksChapter: FC<ChapterProps> = ({ operator }) => (
  <CountChapter
    art={CHAPTER_ART.blocks}
    artEffect="block"
    title={COPY.blocks.title}
    value={formatInt(operator.blocksProposed)}
    label={plural({
      value: operator.blocksProposed,
      variants: COPY.blocks.label,
    })}
  />
);
