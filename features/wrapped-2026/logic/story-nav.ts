export type StoryAction =
  | { type: 'next'; count: number }
  | { type: 'back'; count: number }
  | { type: 'replay' };

export const clampIndex = (index: number, count: number): number =>
  Math.max(0, Math.min(index, count - 1));

export const storyReducer = (index: number, action: StoryAction): number => {
  switch (action.type) {
    case 'next':
      return clampIndex(clampIndex(index, action.count) + 1, action.count);
    case 'back':
      return clampIndex(clampIndex(index, action.count) - 1, action.count);
    case 'replay':
      return 0;
  }
};
