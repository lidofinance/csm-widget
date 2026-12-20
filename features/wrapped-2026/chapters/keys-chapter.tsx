import { FC } from 'react';
import { plural } from 'utils/plural';
import { CHAPTER_ART } from '../assets';
import { COPY } from '../copy';
import { formatInt } from '../logic/format';
import { CountChapter } from './count-chapter';
import type { ChapterProps } from './types';

export const KeysChapter: FC<ChapterProps> = ({ operator }) => (
  <CountChapter
    art={CHAPTER_ART.keys}
    artEffect="key"
    title={COPY.keys.title}
    value={formatInt(operator.keysUploaded)}
    label={plural({
      value: operator.keysUploaded,
      variants: COPY.keys.label,
    })}
  />
);
