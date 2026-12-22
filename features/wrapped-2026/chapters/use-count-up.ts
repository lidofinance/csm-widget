import { useMemo, useRef } from 'react';
import { createCountUp } from '../logic/count-up';
import { usePlaybackClock } from '../story/motion';

export const useCountUp = (value: string, order: number) => {
  const ref = useRef<HTMLSpanElement>(null);
  const counter = useMemo(() => createCountUp(value, order), [value, order]);

  usePlaybackClock((elapsed) => {
    const node = ref.current;
    if (!node) return;
    const { start, duration } = counter;
    const progress = Math.max(0, Math.min(1, (elapsed - start) / duration));
    const text = counter.at(progress);
    if (node.textContent !== text) node.textContent = text;
  });

  return ref;
};
