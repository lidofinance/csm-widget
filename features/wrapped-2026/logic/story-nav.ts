export type StoryAction =
  { type: 'next'; count: number } | { type: 'back' } | { type: 'replay' };

export const clampIndex = (index: number, count: number): number =>
  Math.max(0, Math.min(index, count - 1));

export const storyReducer = (index: number, action: StoryAction): number => {
  switch (action.type) {
    case 'next':
      return clampIndex(index + 1, action.count);
    case 'back':
      return Math.max(index - 1, 0);
    case 'replay':
      return 0;
  }
};
