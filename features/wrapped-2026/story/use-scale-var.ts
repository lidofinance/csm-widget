import { RefObject, useLayoutEffect } from 'react';

export const useScaleVar = (
  measureRef: RefObject<HTMLElement>,
  styledRef: RefObject<HTMLElement>,
  name: string,
  baseWidth: number,
) => {
  useLayoutEffect(() => {
    const measured = measureRef.current;
    const styled = styledRef.current;
    if (!measured || !styled) return;
    const apply = (width: number) =>
      styled.style.setProperty(name, String(width / baseWidth));
    apply(measured.offsetWidth);
    const observer = new ResizeObserver(([entry]) =>
      apply(entry.contentRect.width),
    );
    observer.observe(measured);
    return () => observer.disconnect();
  }, [measureRef, styledRef, name, baseWidth]);
};
