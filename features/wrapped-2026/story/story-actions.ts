import { createContext, useContext } from 'react';
import invariant from 'tiny-invariant';

export type StoryActions = {
  next: () => void;
  back: () => void;
  replay: () => void;
  index: number;
  count: number;
};

export const StoryActionsContext = createContext<StoryActions | null>(null);

export const useStoryActions = (): StoryActions => {
  const value = useContext(StoryActionsContext);
  invariant(value, 'useStoryActions used outside WrappedStory');
  return value;
};
