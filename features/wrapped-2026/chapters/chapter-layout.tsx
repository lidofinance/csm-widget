import type { StaticImageData } from 'next/image';
import { FC, ReactNode } from 'react';
import styled, { css, type Keyframes } from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import {
  EASE,
  artIn,
  blockIn,
  controlsIn,
  crystalIn,
  driftIn,
  emblemIn,
  figureIn,
  heartIn,
  keyIn,
  ringIn,
  rise,
} from '../story/motion';
import { StoryNav } from '../story/story-nav';
import { MetricLabel, MetricValue, StoryTitle } from '../story/styles';

export type LayoutVariant = 'default' | 'centered' | 'tall';

export type ArtEffect =
  'drift' | 'key' | 'block' | 'crystal' | 'ring' | 'emblem' | 'heart';

const ART_ENTRANCE: Record<
  ArtEffect,
  { keyframes: Keyframes; ms: number; delay?: number }
> = {
  drift: { keyframes: driftIn, ms: 1020 },
  key: { keyframes: keyIn, ms: 830 },
  block: { keyframes: blockIn, ms: 890 },
  crystal: { keyframes: crystalIn, ms: 1050 },
  ring: { keyframes: ringIn, ms: 840 },
  emblem: { keyframes: emblemIn, ms: 760, delay: 140 },
  heart: { keyframes: heartIn, ms: 1040, delay: 125 },
};

const Art = styled.div<{ $variant: LayoutVariant }>`
  flex: none;
  width: 440px;
  height: ${({ $variant }) => ($variant === 'tall' ? 537 : 440)}px;

  > img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  ${NAV_MOBILE_MEDIA} {
    ${({ $variant }) =>
      $variant === 'tall'
        ? css`
            width: auto;
            height: min(410px, calc(var(--story-h) * 0.52));
            aspect-ratio: 336 / 410;
            max-width: 100%;
          `
        : css`
            flex: 0 1 336px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: auto;
            min-height: 88px;
          `}
  }
`;

const Copy = styled.div<{ $variant: LayoutVariant }>`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  ${({ $variant }) =>
    $variant !== 'default' &&
    css`
      justify-content: center;
      gap: 52px;
    `}

  ${NAV_MOBILE_MEDIA} {
    flex: none;
    width: 100%;
    justify-content: flex-start;
    align-items: center;
    gap: 0;
  }
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;

  ${NAV_MOBILE_MEDIA} {
    gap: clamp(8px, calc(var(--story-h) * 0.02), 14px);
    align-items: center;
  }
`;

const enter = (keyframes: Keyframes, ms: number, delay = 0) => css`
  animation: ${keyframes} ${ms}ms ${EASE} ${delay}ms both;
`;

const entrance = (art: ArtEffect | undefined, staggerSecond: boolean) => {
  const artEntrance = art
    ? ART_ENTRANCE[art]
    : { keyframes: artIn, ms: 800, delay: 0 };
  return css`
    [data-entering] &,
    [data-replayed] & {
      ${Art} {
        ${enter(artEntrance.keyframes, artEntrance.ms, artEntrance.delay)}
      }
      ${StoryTitle} {
        ${enter(rise, 560, 95)}
      }
      ${MetricLabel} {
        ${enter(rise, 530, 270)}
      }
      ${Body} > p {
        ${enter(rise, 550, 300)}
      }
      ${MetricValue} {
        ${enter(figureIn, 580, 180)}
      }
      ${Copy} > :last-child:not(:first-child) {
        ${enter(controlsIn, 430, 360)}
      }
      ${
        staggerSecond &&
        css`
          ${Body} > div > :nth-child(2) {
            ${enter(rise, 600, 220)}
          }
        `
      }
    }
  `;
};

const Row = styled.div<{
  $variant: LayoutVariant;
  $art?: ArtEffect;
  $staggerSecond: boolean;
}>`
  position: absolute;
  left: 52px;
  right: 56px;
  top: ${({ $variant }) => ($variant === 'tall' ? 136.5 : 171.5)}px;
  height: ${({ $variant }) => ($variant === 'tall' ? 537 : 440)}px;
  display: flex;
  gap: ${({ $variant }) => ($variant === 'centered' ? 0 : 40)}px;

  ${({ $art, $staggerSecond }) => entrance($art, $staggerSecond)}

  ${NAV_MOBILE_MEDIA} {
    box-sizing: border-box;
    inset: 0;
    height: auto;
    padding: clamp(34px, calc(var(--story-h) * 0.06), 44px) 27px
      calc(58px + clamp(14px, calc(var(--story-h) * 0.035), 25px));
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(8px, calc(var(--story-h) * 0.033), 24px);
  }
`;

type ChapterLayoutProps = {
  art?: StaticImageData;
  artNode?: ReactNode;
  children: ReactNode;
  nav?: ReactNode;
  variant?: LayoutVariant;
  artEffect?: ArtEffect;
  staggerSecond?: boolean;
};

export const ChapterLayout: FC<ChapterLayoutProps> = ({
  art,
  artNode,
  children,
  nav = <StoryNav />,
  variant = 'default',
  artEffect,
  staggerSecond = false,
}) => (
  <Row $variant={variant} $art={artEffect} $staggerSecond={staggerSecond}>
    <Art $variant={variant}>
      {artNode ?? (art && <img src={art.src} alt="" />)}
    </Art>
    <Copy $variant={variant}>
      <Body>{children}</Body>
      {nav}
    </Copy>
  </Row>
);
