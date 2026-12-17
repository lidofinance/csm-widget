import { ToastError } from '@lidofinance/lido-ui';
import DownloadIcon from 'assets/wrapped-2026/icons/download.svg?react';
import LinkIcon from 'assets/wrapped-2026/icons/link.svg?react';
import ReplayIcon from 'assets/wrapped-2026/icons/refresh.svg?react';
import { MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { useCopyToClipboard } from 'shared/hooks';
import { trackMatomoEvent } from 'utils';
import { downloadBlob } from 'utils/download-blob';
import { canPrepareShareFile, canShareFiles } from '../card/can-share-files';
import { CardExport } from '../card/card-export';
import { CardStage } from '../card/interactive-card';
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
  shareToken,
}) => {
  const { replay } = useStoryActions();
  const exportRef = useRef<HTMLDivElement>(null);
  const cardFile = useRef<File>();
  const [isExporting, setExporting] = useState(false);
  const shareUrl = shareToken
    ? buildShareUrl(window.location.origin, shareToken)
    : undefined;
  const copyLink = useCopyToClipboard(shareUrl ?? '');
  const fileName = buildCardFileName(operator.identity);

  // navigator.share needs the tap's user activation, so the file must exist before the tap
  useEffect(() => {
    let cancelled = false;
    cardFile.current = undefined;
    if (canPrepareShareFile() && exportRef.current)
      void renderCardImage(exportRef.current)
        .then((blob) => {
          if (cancelled) return;
          cardFile.current = new File([blob], fileName, { type: 'image/png' });
        })
        .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [operator, fileName]);

  const onDownload = useCallback(async () => {
    if (!exportRef.current) return;
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026Download);
    setExporting(true);
    try {
      downloadBlob(
        fileName,
        cardFile.current ?? (await renderCardImage(exportRef.current)),
      );
    } catch (error) {
      console.error(error);
      ToastError(COPY.error.image);
    } finally {
      setExporting(false);
    }
  }, [fileName]);

  const onShare = useCallback(async () => {
    const text = buildTweetText(operator);
    const openIntent = () => {
      trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026ShareX);
      window.open(
        buildTweetUrl(text, shareUrl),
        '_blank',
        'noopener,noreferrer',
      );
    };
    const file = cardFile.current;
    if (!file || !canShareFiles(file)) return openIntent();
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026ShareNative);
    try {
      await navigator.share({
        files: [file],
        text,
        ...(shareUrl && { url: shareUrl }),
      });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') openIntent();
    }
  }, [operator, shareUrl]);

  const onCopyLink = useCallback(() => {
    trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.wrapped2026CopyLink);
    copyLink();
  }, [copyLink]);

  return (
    <ChapterLayout
      variant="tall"
      artNode={
        <CardSlot>
          <CardStage operator={operator} />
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
          {shareUrl && (
            <CircleButton
              type="button"
              onClick={onCopyLink}
              aria-label={COPY.share.copyLink}
            >
              <LinkIcon />
            </CircleButton>
          )}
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
