import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { css, Interpolation, keyframes } from 'styled-components';
import type { PlaybackClock } from './playback-clock';

export const EASE = 'cubic-bezier(.2, .72, .24, 1)';

export const reducedMotion = (rules: Interpolation<object>) => css`
  @media (prefers-reduced-motion: reduce) {
    ${rules}
  }
`;

export const backgroundDrift = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  35% { transform: translate3d(-2.2%, 1.4%, 0) scale(1.065); }
  70% { transform: translate3d(1.9%, -1.7%, 0) scale(1.06); }
`;
export const rise = keyframes`
  from { opacity: 0; transform: translateY(13px); }
  to { opacity: 1; transform: translateY(0); }
`;
export const rewindOut = keyframes`
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: scale(.98); }
`;
export const drain = keyframes`
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
`;
export const controlsIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
export const figureIn = keyframes`
  from { opacity: 0; transform: translateY(12px) scale(.96); }
  to { opacity: 1; transform: none; }
`;
export const artIn = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(.97); }
  to { opacity: 1; transform: none; }
`;
export const driftIn = keyframes`
  from { opacity: 0; transform: translateY(-14px) rotate(-8deg) scale(.96); }
  to { opacity: 1; transform: none; }
`;
export const keyIn = keyframes`
  from { opacity: 0; transform: translate(-16px, 8px) rotate(-13deg) scale(.93); }
  to { opacity: 1; transform: none; }
`;
export const blockIn = keyframes`
  from { opacity: 0; transform: translateY(21px) scale(.89); }
  73% { opacity: 1; transform: translateY(-2px) scale(1.015); }
  to { opacity: 1; transform: none; }
`;
export const crystalIn = keyframes`
  from { opacity: 0; transform: translateY(25px) scale(.94); }
  to { opacity: 1; transform: none; }
`;
export const ringIn = keyframes`
  from { opacity: 0; transform: scale(.94) rotate(-10deg); }
  to { opacity: 1; transform: none; }
`;
export const emblemIn = keyframes`
  from { opacity: 0; transform: scale(.72) rotate(-10deg); }
  to { opacity: 1; transform: none; }
`;
export const heartIn = keyframes`
  from { opacity: 0; transform: translateY(18px) scale(.82); }
  70% { transform: translateY(-4px); }
  to { opacity: 1; transform: none; }
`;
export const deal = keyframes`
  from { opacity: 0; transform: translateY(24px) rotateY(-17deg) rotateZ(5deg) scale(.91); }
  to { opacity: 1; transform: none; }
`;
export const settle = keyframes`
  from { opacity: 0; transform: translateY(16px) scale(.96); }
  to { opacity: 1; transform: none; }
`;
export const sweep = keyframes`
  0% { opacity: 0; transform: translateX(-120%); }
  25% { opacity: 1; }
  100% { opacity: 0; transform: translateX(120%); }
`;
export const levitate = keyframes`
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -4px; }
`;
export const idleLight = keyframes`
  0%, 100% { background-position: 38% 43%, 56% 55%; }
  50% { background-position: 65% 59%, 36% 47%; }
`;

export const PlaybackClockContext = createContext<PlaybackClock | null>(null);

// Passed to count-up callbacks when motion is reduced or no clock is mounted.
export const FINISHED_MS = 1e9;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );

/** Called with elapsed ms of the current chapter: 0 on start, each frame while playing, frozen value on pause. */
export const usePlaybackClock = (cb: (elapsedMs: number) => void) => {
  const clock = useContext(PlaybackClockContext);
  const reduced = usePrefersReducedMotion();
  const cbRef = useRef(cb);
  useLayoutEffect(() => {
    cbRef.current = cb;
  });

  useEffect(() => {
    if (!clock || reduced) {
      cbRef.current(FINISHED_MS);
      return;
    }
    return clock.subscribe((ms) => cbRef.current(ms));
  }, [clock, reduced]);
};
