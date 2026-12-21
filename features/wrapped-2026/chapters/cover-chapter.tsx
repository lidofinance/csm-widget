import ArrowRight from 'assets/icons/arrow-right.svg?react';
import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { CHAPTER_ART, COVER_SPARKLE, YEAR_OUTLINE } from '../assets';
import { COPY } from '../copy';
import { useStoryActions } from '../story/story-actions';
import { StoryNav } from '../story/story-nav';
import { PillButton } from '../story/styles';
import { ChapterLayout } from './chapter-layout';

const Sparkle = styled.img`
  position: absolute;
  left: calc(88.54% - 20px);
  top: calc(14.55% - 20px);
  width: 116px;
  height: 118px;
  pointer-events: none;

  ${NAV_MOBILE_MEDIA} {
    left: calc(82.82% - 9.6px);
    top: calc(14.1% - 9.6px);
    width: 55px;
    height: 56px;
  }
`;

const Outline = styled.img`
  width: 400px;
  height: 130px;
  margin-bottom: -8px;

  ${NAV_MOBILE_MEDIA} {
    width: auto;
    height: min(66px, calc(var(--story-h) * 0.09));
    aspect-ratio: 203 / 66;
    margin-bottom: 6px;
  }
`;

const CoverTitle = styled.h1`
  margin: 0;
  font-weight: 800;
  font-size: 64px;
  line-height: 1;
  letter-spacing: -1.9px;
  text-transform: uppercase;
  white-space: pre-line;
  color: inherit;

  ${NAV_MOBILE_MEDIA} {
    font-size: 38px;
    letter-spacing: -1.52px;
    text-align: center;
  }
`;

const CoverArt = styled.img<{ $dim: boolean }>`
  opacity: ${({ $dim }) => ($dim ? 0.4 : 1)};
`;

const FullPill = styled(PillButton)`
  width: 100%;
`;

type CoverProps = { isLoading: boolean; error: boolean; onRetry?: () => void };

export const CoverChapter: FC<CoverProps> = ({ isLoading, error, onRetry }) => {
  const { next } = useStoryActions();

  const cta = error ? (
    <FullPill type="button" onClick={onRetry}>
      {COPY.error.retry}
    </FullPill>
  ) : (
    <FullPill type="button" disabled={isLoading} onClick={next}>
      {COPY.cover.cta}
      <ArrowRight />
    </FullPill>
  );

  return (
    <>
      <Sparkle src={COVER_SPARKLE} alt="" />
      <ChapterLayout
        variant="centered"
        artNode={
          <CoverArt src={CHAPTER_ART.cover.src} alt="" $dim={isLoading} />
        }
        nav={<StoryNav showBack={false}>{cta}</StoryNav>}
      >
        <Outline src={YEAR_OUTLINE} alt="2026" />
        <CoverTitle>
          {error ? COPY.error.title : COPY.cover.title.replace(' of ', ' of\n')}
        </CoverTitle>
      </ChapterLayout>
    </>
  );
};
