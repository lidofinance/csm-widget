import { ComponentPropsWithoutRef, forwardRef, useRef } from 'react';
import { useScaleVar } from './use-scale-var';
import { STORY_W, StoryFrame, StoryViewport } from './styles';

export const ScaledStoryFrame = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<'div'>
>((props, ref) => {
  const viewportRef = useRef<HTMLDivElement>(null);

  useScaleVar(viewportRef, viewportRef, '--story-scale', STORY_W);

  return (
    <StoryViewport ref={viewportRef}>
      <StoryFrame ref={ref} {...props} />
    </StoryViewport>
  );
});

ScaledStoryFrame.displayName = 'ScaledStoryFrame';
