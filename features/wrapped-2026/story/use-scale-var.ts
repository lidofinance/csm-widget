import { RefObject, useLayoutEffect } from 'react';

export const useScaleVar = (
  ref: RefObject<HTMLElement>,
  name: string,
  baseWidth: number,
) => {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const apply = (width: number) =>
      element.style.setProperty(name, String(width / baseWidth));
    apply(element.offsetWidth);
    const observer = new ResizeObserver(([entry]) =>
      apply(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, name, baseWidth]);
};
