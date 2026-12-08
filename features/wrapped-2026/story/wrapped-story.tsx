import { MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import {
  FC,
  MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { NAV_MOBILE_MAX_WIDTH } from 'styles/constants';
import { trackMatomoEvent } from 'utils';
import { STAT_CHAPTERS } from '../chapters';
import { CoverChapter } from '../chapters/cover-chapter';
import { NoDataChapter } from '../chapters/no-data-chapter';
import type { WrappedApiResponse, WrappedModule } from '../data/types';
import { buildChapters } from '../logic/chapters';
import { clampIndex, storyReducer } from '../logic/story-nav';
import { ProgressBar } from './progress-bar';
import { StoryActionsContext } from './story-actions';
import { StoryFrame } from './styles';

export type WrappedStoryProps = {
  module: WrappedModule;
  id: string;
  data: WrappedApiResponse | undefined;
  isLoading: boolean;
  onRetry?: () => void;
  initialIndex?: number;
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
}) => {
  const chapters = useMemo(
    () => (data ? buildChapters(data) : ['cover' as const]),
    [data],
  );
  const [rawIndex, dispatch] = useReducer(storyReducer, initialIndex);
  const index = clampIndex(rawIndex, chapters.length);
  const frameRef = useRef<HTMLDivElement>(null);

  const next = useCallback(() => {
    trackMatomoEvent(
      index === 0
        ? MATOMO_CLICK_EVENTS_TYPES.wrapped2026Start
        : MATOMO_CLICK_EVENTS_TYPES.wrapped2026Next,
    );
    dispatch({ type: 'next', count: chapters.length });
  }, [index, chapters.length]);
  const back = useCallback(
    () => dispatch({ type: 'back', count: chapters.length }),
    [chapters.length],
  );
  const replay = useCallback(() => {
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026Replay);
    dispatch({ type: 'replay' });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!data || isEditable(event.target)) return;
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [data, next, back]);

  const onFrameClick = (event: MouseEvent<HTMLDivElement>) => {
    const frame = frameRef.current;
    if (!data || !frame || window.innerWidth > NAV_MOBILE_MAX_WIDTH) return;
    if ((event.target as HTMLElement).closest('button, a')) return;
    const { left, width } = frame.getBoundingClientRect();
    if (event.clientX - left > width / 2) next();
    else back();
  };

  const actions = useMemo(
    () => ({ next, back, replay, index, count: chapters.length }),
    [next, back, replay, index, chapters.length],
  );

  const chapterId = chapters[index];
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
      <StoryFrame
        ref={frameRef}
        onClick={onFrameClick}
        data-testid="wrappedStory"
        data-chapter={chapterId}
      >
        <ProgressBar count={chapters.length} index={index} />
        {renderChapter()}
      </StoryFrame>
    </StoryActionsContext.Provider>
  );
};
