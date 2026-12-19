import styled, { css } from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { REWIND_FADE_MS } from '../logic/story-nav';
import { backgroundDrift, EASE, reducedMotion, rewindOut } from './motion';

export const storyBackground = css`
  background:
    radial-gradient(
      51.5% 45.5% at 51% 49%,
      rgba(60, 83, 163, 0.45) 0%,
      rgba(60, 83, 163, 0.2385) 38%,
      rgba(60, 83, 163, 0.045) 74%,
      rgba(60, 83, 163, 0) 100%
    ),
    radial-gradient(
      57.5% 62.5% at 88% 70%,
      rgba(39, 142, 205, 0.62) 0%,
      rgba(39, 142, 205, 0.3286) 38%,
      rgba(39, 142, 205, 0.062) 74%,
      rgba(39, 142, 205, 0) 100%
    ),
    radial-gradient(
      67.5% 55% at 1% 78%,
      rgba(130, 100, 234, 0.72) 0%,
      rgba(130, 100, 234, 0.3816) 38%,
      rgba(130, 100, 234, 0.072) 74%,
      rgba(130, 100, 234, 0) 100%
    ),
    radial-gradient(
      52% 66% at 95% 29%,
      rgba(93, 98, 235, 0.75) 0%,
      rgba(93, 98, 235, 0.3975) 38%,
      rgba(93, 98, 235, 0.075) 74%,
      rgba(93, 98, 235, 0) 100%
    ),
    linear-gradient(
      162.18deg,
      #171738 0%,
      #282356 44%,
      #29295d 79%,
      #202049 100%
    );
`;

export const STORY_W = 1000;
export const STORY_H = 750;
const STORY_MIN_W = 640;
// header 82 + main margin 8 + empty heading margin 32
const STORY_TOP_CHROME = 122;
const STORY_BOTTOM_GAP = 28;
const STORY_CHROME = STORY_TOP_CHROME + STORY_BOTTOM_GAP;

export const StoryViewport = styled.div`
  && {
    width: min(
      ${STORY_W}px,
      calc(100vw - 2 * var(--layout-side-width) - 64px),
      max(${STORY_MIN_W}px, calc((100dvh - ${STORY_CHROME}px) * 4 / 3))
    );
  }
  aspect-ratio: 4 / 3;
  align-self: center;
  min-height: 0;

  ${NAV_MOBILE_MEDIA} {
    && {
      width: calc(100% + 2 * var(--layout-gutter));
    }
    margin-inline: calc(-1 * var(--layout-gutter));
    aspect-ratio: auto;
  }
`;

export const StoryFrame = styled.div`
  width: ${STORY_W}px;
  height: ${STORY_H}px;
  transform-origin: 0 0;
  transform: scale(var(--story-scale, 1));
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  color: #f9faff;
  font-family: Manrope, sans-serif;
  touch-action: pan-y;
  isolation: isolate;
  ${storyBackground}

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    ${storyBackground}
    animation: ${backgroundDrift} 24s ease-in-out infinite;
  }

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23g%29' opacity='.6'/%3E%3C/svg%3E");
    opacity: 0.08;
  }

  &[data-paused='true']::after,
  &[data-paused='true'],
  &[data-paused='true'] *,
  &[data-paused='true'] *::before,
  &[data-paused='true'] *::after {
    animation-play-state: paused !important;
  }

  &[data-rewinding] > :not([data-story-chrome]) {
    animation: ${rewindOut} ${REWIND_FADE_MS}ms ${EASE} both;
  }

  ${reducedMotion(css`
    &,
    &::after,
    & *,
    & *::before,
    & *::after {
      animation: none !important;
      transition: none !important;
    }
  `)}

  ${NAV_MOBILE_MEDIA} {
    width: 100%;
    transform: none;
    --story-h: max(480px, calc(100dvh - ${STORY_TOP_CHROME}px));
    height: var(--story-h);
    border-radius: 0;
    padding-inline: 27px;
  }
`;

export const VisuallyHidden = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const roundButton = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid #fff;
  border-radius: 24px;
  cursor: pointer;
  touch-action: manipulation;
  transition:
    background-color 160ms ease,
    border-color 160ms ease,
    transform 160ms ease;

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;

export const pillButton = css`
  ${roundButton}
  gap: 8px;
  height: 48px;
  width: 218px;
  background: #fff;
  color: #000;
  font:
    700 14px/20px Manrope,
    sans-serif;

  @media (hover: hover) {
    &:hover:not(:disabled) {
      background: #eaf3ff;
      border-color: #eaf3ff;
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }

  ${NAV_MOBILE_MEDIA} {
    flex: 1;
    width: auto;
    height: 46px;
  }
`;

export const PillButton = styled.button`
  ${pillButton}
`;

export const CircleButton = styled.button`
  ${roundButton}
  flex: none;
  width: 48px;
  height: 48px;
  background: transparent;
  color: #fff;

  @media (hover: hover) {
    &:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.125);
    }
  }

  ${NAV_MOBILE_MEDIA} {
    width: 46px;
    height: 46px;
  }
`;

export const StoryTitle = styled.h2<{ $size?: number }>`
  margin: 0;
  font-weight: 800;
  font-size: ${({ $size = 40 }) => $size}px;
  line-height: 1;
  letter-spacing: ${({ $size = 40 }) => ($size >= 56 ? -2.6 : -1.9)}px;
  text-transform: uppercase;
  color: inherit;

  ${NAV_MOBILE_MEDIA} {
    font-size: 38px;
    letter-spacing: -1.52px;
    text-align: center;
  }
`;

export const gradientText = css`
  background-image: linear-gradient(
    28.04deg,
    #f5fdff 6.53%,
    rgba(226, 245, 255, 0.4) 50.18%,
    rgba(218, 226, 252, 0.3) 109.2%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
`;

export const MetricValue = styled.div<{ $size?: number }>`
  font-weight: 800;
  font-size: ${({ $size = 100 }) => $size}px;
  line-height: 1;
  letter-spacing: -5.6px;
  ${gradientText}

  ${NAV_MOBILE_MEDIA} {
    font-size: min(
      ${({ $size = 100 }) => Math.round($size * 0.7)}px,
      calc(
        var(--story-h) * ${({ $size = 100 }) => +($size * 0.000993).toFixed(4)}
      )
    );
    letter-spacing: -0.036em;
    text-align: center;
  }
`;

export const MetricLabel = styled.div`
  margin-top: 20px;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.4;
  letter-spacing: -1px;

  ${NAV_MOBILE_MEDIA} {
    margin-top: clamp(8px, calc(var(--story-h) * 0.02), 20px);
    font-size: 17px;
    line-height: 20px;
    letter-spacing: -0.34px;
    text-align: center;
  }
`;
