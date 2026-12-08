import type { ChapterId } from './chapters';

export type StoryAction =
  | { type: 'next'; count: number }
  | { type: 'back'; count: number }
  | { type: 'goto'; index: number; count: number }
  | { type: 'replay' };

export const clampIndex = (index: number, count: number): number =>
  Math.max(0, Math.min(index, count - 1));

export const storyReducer = (index: number, action: StoryAction): number => {
  switch (action.type) {
    case 'next':
      return clampIndex(clampIndex(index, action.count) + 1, action.count);
    case 'back':
      return clampIndex(clampIndex(index, action.count) - 1, action.count);
    case 'goto':
      return clampIndex(Math.trunc(action.index) || 0, action.count);
    case 'replay':
      return 0;
  }
};

// Chapters without an entry (cover, collectible, no-data) never auto-advance.
export const CHAPTER_DURATIONS: Partial<Record<ChapterId, number>> = {
  time: 5000,
  keys: 4250,
  blocks: 4250,
  eth: 5500,
  performance: 5250,
  top: 5250,
  journey: 5750,
  type: 6000,
  identity: 5000,
};

export const chapterDuration = (
  chapter: ChapterId | undefined,
  autoplay: boolean,
): number | null => (autoplay && chapter && CHAPTER_DURATIONS[chapter]) || null;

export const canJump = (hasData: boolean, rewinding: boolean): boolean =>
  hasData && !rewinding;

export const REWIND_SEGMENT_MS = 180;
export const REWIND_STAGGER_MS = 35;
export const REWIND_FADE_MS = 250;

export const rewindDuration = (count: number): number =>
  Math.max(
    REWIND_FADE_MS,
    Math.max(0, count - 1) * REWIND_STAGGER_MS + REWIND_SEGMENT_MS,
  );
