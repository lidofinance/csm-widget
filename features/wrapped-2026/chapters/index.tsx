import { FC } from 'react';
import type { ChapterId } from '../logic/chapters';
import { BlocksChapter } from './blocks-chapter';
import { CollectibleChapter } from './collectible-chapter';
import { EthChapter } from './eth-chapter';
import { IdentityChapter } from './identity-chapter';
import { JourneyChapter } from './journey-chapter';
import { KeysChapter } from './keys-chapter';
import { PerformanceChapter } from './performance-chapter';
import { TimeChapter } from './time-chapter';
import { TopChapter } from './top-chapter';
import { TypeChapter } from './type-chapter';
import type { ChapterProps } from './types';

export const STAT_CHAPTERS: Record<
  Exclude<ChapterId, 'cover' | 'no-data'>,
  FC<ChapterProps>
> = {
  time: TimeChapter,
  keys: KeysChapter,
  blocks: BlocksChapter,
  eth: EthChapter,
  performance: PerformanceChapter,
  top: TopChapter,
  journey: JourneyChapter,
  type: TypeChapter,
  identity: IdentityChapter,
  collectible: CollectibleChapter,
};
