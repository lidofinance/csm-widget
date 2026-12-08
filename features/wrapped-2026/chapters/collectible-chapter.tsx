import { ToastError } from '@lidofinance/lido-ui';
import DownloadIcon from 'assets/icons/download-2.svg?react';
import ReplayIcon from 'assets/icons/rotate.svg?react';
import { MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import { FC, useCallback, useRef, useState } from 'react';
import { trackMatomoEvent } from 'utils';
import { downloadBlob } from 'utils/download-blob';
import { CardExport } from '../card/card-export';
import { CollectibleCard } from '../card/collectible-card';
import { renderCardImage } from '../card/render-card-image';
import { COPY } from '../copy';
import {
  buildCardFileName,
  buildShareUrl,
  buildTweetText,
  buildTweetUrl,
} from '../logic/share';
import { useStoryActions } from '../story/story-actions';
import { StoryNav } from '../story/story-nav';
import { CircleButton, PillButton, StoryTitle } from '../story/styles';
import { ChapterLayout } from './chapter-layout';
import { CardSlot } from './collectible-chapter.styles';
import type { ChapterProps } from './types';

export const CollectibleChapter: FC<ChapterProps> = ({
  operator,
  module,
  id,
}) => {
  const { replay } = useStoryActions();
  const exportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setExporting] = useState(false);

  const onDownload = useCallback(async () => {
    if (!exportRef.current) return;
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026Download);
    setExporting(true);
    try {
      downloadBlob(
        buildCardFileName(module, id),
        await renderCardImage(exportRef.current),
      );
    } catch (error) {
      console.error(error);
      ToastError(COPY.error.image);
    } finally {
      setExporting(false);
    }
  }, [module, id]);

  const onShare = useCallback(() => {
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026ShareX);
    const url = buildShareUrl(window.location.origin, module, id);
    window.open(
      buildTweetUrl(buildTweetText(operator), url),
      '_blank',
      'noopener,noreferrer',
    );
  }, [operator, module, id]);

  return (
    <ChapterLayout
      variant="tall"
      artNode={
        <CardSlot>
          <CollectibleCard operator={operator} />
        </CardSlot>
      }
      nav={
        <StoryNav showBack={false}>
          <PillButton type="button" onClick={onShare}>
            {COPY.collectible.share}
          </PillButton>
          <CircleButton
            type="button"
            onClick={onDownload}
            disabled={isExporting}
            aria-label="Download card"
          >
            <DownloadIcon />
          </CircleButton>
          <CircleButton type="button" onClick={replay} aria-label="Replay">
            <ReplayIcon />
          </CircleButton>
        </StoryNav>
      }
    >
      <StoryTitle $size={64}>{COPY.collectible.title}</StoryTitle>
      <CardExport operator={operator} exportRef={exportRef} />
    </ChapterLayout>
  );
};
