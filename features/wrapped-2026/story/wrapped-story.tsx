import { MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import {
  FC,
  Fragment,
  MouseEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { NAV_MOBILE_MAX_WIDTH } from 'styles/constants';
import { trackMatomoEvent } from 'utils';
import { STAT_CHAPTERS } from '../chapters';
import { CoverChapter } from '../chapters/cover-chapter';
import { NoDataChapter } from '../chapters/no-data-chapter';
import type { WrappedApiResponse, WrappedModule } from '../data/types';
import { buildChapters } from '../logic/chapters';
import {
  canJump,
  chapterDuration,
  clampIndex,
  rewindDuration,
  storyReducer,
} from '../logic/story-nav';
import { PlaybackClockContext, usePrefersReducedMotion } from './motion';
import { PlaybackClock } from './playback-clock';
import { usePreloadStoryArt } from './preload-art';
import { ProgressBar } from './progress-bar';
import { StoryActionsContext } from './story-actions';
import { ScaledStoryFrame } from './scaled-story-frame';
import { VisuallyHidden } from './styles';

export type WrappedStoryProps = {
  module: WrappedModule;
  id: string;
  data: WrappedApiResponse | undefined;
  isLoading: boolean;
  onRetry?: () => void;
  initialIndex?: number;
  autoplay?: boolean;
};

const TAP_MAX_TRAVEL = 13;
const TAP_MAX_MS = 340;
const SWIPE_MIN_DX = 38;
const SWIPE_DOMINANCE = 1.25;

type Gesture = {
  id: number;
  x: number;
  y: number;
  time: number;
  isTouch: boolean;
};

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

export const WrappedStory: FC<WrappedStoryProps> = ({
  module,
  id,
  data,
  isLoading,
  onRetry,
  initialIndex = 0,
  autoplay = true,
}) => {
  usePreloadStoryArt(data);
  const chapters = useMemo(
    () => (data ? buildChapters(data) : ['cover' as const]),
    [data],
  );
  const [rawIndex, dispatch] = useReducer(storyReducer, initialIndex);
  const index = clampIndex(rawIndex, chapters.length);
  const frameRef = useRef<HTMLDivElement>(null);
  const chapterId = chapters[index];
  const duration = data ? chapterDuration(chapterId, autoplay) : null;

  const clock = useMemo(() => new PlaybackClock(), []);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const paused = held || hidden;
  const gestureRef = useRef<Gesture | null>(null);
  const suppressClickRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();
  const [rewinding, setRewinding] = useState(false);
  const [replayed, setReplayed] = useState(false);
  const rewindingRef = useRef(false);
  const rewindTimerRef = useRef<number>();

  const next = useCallback(() => {
    if (rewindingRef.current) return;
    trackMatomoEvent(
      index === 0
        ? MATOMO_CLICK_EVENTS_TYPES.wrapped2026Start
        : MATOMO_CLICK_EVENTS_TYPES.wrapped2026Next,
    );
    dispatch({ type: 'next', count: chapters.length });
  }, [index, chapters.length]);
  const back = useCallback(() => {
    if (rewindingRef.current) return;
    dispatch({ type: 'back', count: chapters.length });
  }, [chapters.length]);
  const complete = useCallback(
    () => dispatch({ type: 'next', count: chapters.length }),
    [chapters.length],
  );
  const jump = useCallback(
    (target: number) => {
      if (rewindingRef.current) return;
      if (index === 0 && target !== 0)
        trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026Start);
      if (target === index) clock.configure(duration, complete);
      else dispatch({ type: 'goto', index: target, count: chapters.length });
    },
    [index, clock, duration, complete, chapters.length],
  );
  const replay = useCallback(() => {
    if (rewindingRef.current) return;
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026Replay);
    if (reducedMotion) {
      dispatch({ type: 'replay' });
      return;
    }
    rewindingRef.current = true;
    setRewinding(true);
    rewindTimerRef.current = window.setTimeout(() => {
      rewindingRef.current = false;
      dispatch({ type: 'replay' });
      setReplayed(true);
      setRewinding(false);
    }, rewindDuration(chapters.length));
  }, [reducedMotion, chapters.length]);

  useEffect(() => () => window.clearTimeout(rewindTimerRef.current), []);
  useEffect(() => {
    if (index !== 0) setReplayed(false);
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!data || isEditable(event.target)) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [data, next, back]);

  useLayoutEffect(() => {
    clock.configure(duration, complete);
  }, [clock, index, duration, complete]);

  useEffect(
    () => clock.setPaused(paused || rewinding),
    [clock, paused, rewinding],
  );
  useEffect(() => () => clock.destroy(), [clock]);

  useEffect(() => {
    const onVisibility = () => {
      setHidden(document.hidden);
      if (document.hidden) {
        gestureRef.current = null;
        setHeld(false);
      }
    };
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    suppressClickRef.current = false;
    if (!data || index === 0 || gestureRef.current) return;
    if (!event.isPrimary || event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, a, [data-interactive]'))
      return;
    gestureRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      isTouch: event.pointerType === 'touch',
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeld(true);
  };

  const endGesture = (
    event: PointerEvent<HTMLDivElement>,
    navigate: boolean,
  ) => {
    const start = gestureRef.current;
    if (start?.id !== event.pointerId) return;
    gestureRef.current = null;
    setHeld(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (!navigate) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const isTap =
      Math.hypot(dx, dy) < TAP_MAX_TRAVEL &&
      performance.now() - start.time < TAP_MAX_MS;
    suppressClickRef.current = !isTap;
    if (
      start.isTouch &&
      Math.abs(dx) > SWIPE_MIN_DX &&
      Math.abs(dx) > Math.abs(dy) * SWIPE_DOMINANCE
    ) {
      if (dx < 0) next();
      else back();
    }
  };

  const onFrameClick = (event: MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const frame = frameRef.current;
    if (!data || !frame || window.innerWidth > NAV_MOBILE_MAX_WIDTH) return;
    if ((event.target as HTMLElement).closest('button, a, [data-interactive]'))
      return;
    const { left, width } = frame.getBoundingClientRect();
    if (event.clientX - left > width / 2) next();
    else back();
  };

  const actions = useMemo(
    () => ({ next, back, replay, index, count: chapters.length }),
    [next, back, replay, index, chapters.length],
  );

  const renderChapter = () => {
    if (chapterId === 'cover')
      return (
        <CoverChapter
          isLoading={isLoading}
          error={!isLoading && !data}
          onRetry={onRetry}
        />
      );
    if (chapterId === 'no-data' || !data?.operator) return <NoDataChapter />;
    const Chapter = STAT_CHAPTERS[chapterId];
    return (
      <Chapter
        network={data.network}
        operator={data.operator}
        module={module}
        id={id}
      />
    );
  };

  return (
    <StoryActionsContext.Provider value={actions}>
      <PlaybackClockContext.Provider value={clock}>
        <ScaledStoryFrame
          ref={frameRef}
          onClick={onFrameClick}
          onPointerDown={onPointerDown}
          onPointerUp={(event) => endGesture(event, true)}
          onPointerCancel={(event) => endGesture(event, false)}
          onLostPointerCapture={(event) => endGesture(event, false)}
          data-testid="wrappedStory"
          data-chapter={chapterId}
          data-entering={index > 0 || undefined}
          data-paused={paused || undefined}
          data-rewinding={rewinding || undefined}
          data-replayed={(replayed && index === 0) || undefined}
        >
          <ProgressBar
            count={chapters.length}
            index={index}
            duration={duration}
            canJump={canJump(!!data, rewinding)}
            rewinding={rewinding}
            onJump={jump}
          />
          <Fragment key={index}>{renderChapter()}</Fragment>
          <VisuallyHidden role="status" aria-live="polite">
            Story {index + 1} of {chapters.length}
          </VisuallyHidden>
        </ScaledStoryFrame>
      </PlaybackClockContext.Provider>
    </StoryActionsContext.Provider>
  );
};
