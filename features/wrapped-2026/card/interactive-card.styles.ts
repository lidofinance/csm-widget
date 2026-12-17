import styled, { css } from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import {
  EASE,
  deal,
  idleLight,
  reducedMotion,
  settle,
  sweep,
} from '../story/motion';

const TRACK_MS = 115;
const RETURN_EASE = 'cubic-bezier(.19, 1, .22, 1)';
const SOFT_EASE = 'cubic-bezier(.2, .72, .24, 1)';

export const CARD_W = 380;
export const CARD_H = 475;
export const REVEAL_MS = 600;
const DEAL_MS = 970;

export type EntranceKind = 'deal' | 'reveal';

export const Target = styled.div<{ $expanded?: boolean }>`
  --rx: 0deg;
  --card-rest-angle: ${({ $expanded }) => ($expanded ? '0deg' : '-3deg')};
  --ry: 0deg;
  --mx: 50%;
  --my: 51%;
  --foil-angle: 121deg;
  --lean: 0;
  --foil-aperture: linear-gradient(
    transparent 8%,
    #0005 29%,
    #000 44%,
    #000 65%,
    #0005 75%,
    transparent 88%
  );
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  perspective: calc(680px * var(--scale, 1));
  touch-action: none;
  user-select: none;

  &:has(button:focus-visible) > :first-child {
    outline: 2px solid #8effef;
    outline-offset: 4px;
    border-radius: 27px;
  }
`;

export const Entrance = styled.div<{ $entrance?: EntranceKind }>`
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  // hit-testing the tilted card would move its edge away from the pointer
  pointer-events: none;
  ${({ $entrance }) =>
    $entrance === 'deal' &&
    css`
      animation: ${deal} ${DEAL_MS}ms ${SOFT_EASE} both;
    `}
  ${({ $entrance }) =>
    $entrance === 'reveal' &&
    css`
      animation: ${settle} ${REVEAL_MS}ms ${EASE} both;

      ${reducedMotion(css`
        animation: none;
      `)}
    `}
`;

export const Sweep = styled.div<{ $entrance: EntranceKind }>`
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 38%,
    rgba(255, 255, 255, 0.55) 50%,
    transparent 62%
  );
  mix-blend-mode: screen;
  animation: ${sweep} 900ms ${EASE}
    ${({ $entrance }) => ($entrance === 'deal' ? DEAL_MS : REVEAL_MS)}ms both;

  ${reducedMotion(css`
    display: none;
  `)}
`;

export const Turn = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  transform: rotateZ(var(--card-rest-angle)) rotateX(var(--rx))
    rotateY(var(--ry));
  transition: transform 700ms ${RETURN_EASE};

  [data-tracking='true'] > * > & {
    transition-duration: ${TRACK_MS}ms;
  }

  [data-zooming='true'] & {
    transition: none;
  }

  ${reducedMotion(css`
    transform: rotateZ(var(--card-rest-angle));
    transition: none;
    animation: none !important;
  `)}
`;

export const Scale = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  width: ${CARD_W}px;
  height: ${CARD_H}px;
  transform: scale(var(--scale, 1));
  transform-origin: left top;
  isolation: isolate;
`;

export const HitArea = styled.button`
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  border-radius: 7% / 5.6%;
  transform: rotate(var(--card-rest-angle));
  background: transparent;
  cursor: pointer;
  touch-action: none;

  &:focus-visible {
    outline: none;
  }
`;

const layer = css`
  position: absolute;
  inset: 7px;
  border-radius: 22.6px;
  pointer-events: none;
  transition:
    opacity 580ms ${SOFT_EASE},
    background-position 580ms ${SOFT_EASE};

  [data-tracking='true'] & {
    transition-duration: 180ms, 80ms;
  }

  ${reducedMotion(css`
    display: none;
  `)}
`;

export const Optics = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 27px;
  overflow: hidden;
  pointer-events: none;
`;

export const Foil = styled.div`
  ${layer}
  background-image:
    repeating-linear-gradient(29deg, #331652 0%, #e24484 7%, #ffc063 12%, #87ef93 17%, #38d9fc 22%, #7668fb 28%, #331652 34%),
    repeating-linear-gradient(var(--foil-angle), #15102f 0%, #422567 5%, #a78fd2 8%, #f3efff 9%, #5e437e 11%, #171332 19%);
  background-blend-mode: hard-light;
  background-position:
    var(--mx) var(--my),
    calc(100% - var(--mx)) var(--my);
  background-size:
    295% 252%,
    182% 185%;
  mask-image:
    var(--foil-aperture),
    radial-gradient(
      ellipse at var(--mx) var(--my),
      #000 6%,
      #000e 43%,
      #0007 72%,
      #0003 95%
    );
  mask-composite: intersect;
  mix-blend-mode: color-dodge;
  opacity: 0.24;

  [data-tracking='true'] & {
    opacity: calc(0.76 + 0.23 * var(--lean));
  }

  [data-tracking='false'] & {
    animation: ${idleLight} 6.8s ease-in-out 1s infinite;
  }
`;

export const Spectrum = styled.div`
  ${layer}
  background-image:
    repeating-linear-gradient(5deg, #92a2fd, #e197f9 8%, #ffbdb9 15%, #fff0a1 21%, #7ffad3 27%, #8bbafd 34%, #92a2fd 41%),
    repeating-linear-gradient(calc(var(--foil-angle) - 9deg), transparent 0 8px, #23173b 12px, #ffe6ff 14px, #f9f4ff 16px, #27143b 22px, transparent 32px);
  background-blend-mode: multiply;
  background-position:
    center var(--my),
    calc(100% - var(--mx)) calc(100% - var(--my));
  background-size:
    145% 275%,
    145% 134%;
  mask-image:
    var(--foil-aperture),
    radial-gradient(
      ellipse at var(--mx) var(--my),
      #000 10%,
      #0009 40%,
      transparent 78%
    );
  mask-composite: intersect;
  mix-blend-mode: screen;
  opacity: 0.08;

  [data-tracking='true'] & {
    opacity: calc(0.24 + 0.24 * var(--lean));
  }
`;

export const Grating = styled.div`
  ${layer}
  background-image:
    radial-gradient(circle at 22% 29%, #e2ffff 0 0.65px, transparent 1.2px),
    radial-gradient(circle at 69% 63%, #ffe7fb 0 0.55px, transparent 1.2px),
    repeating-radial-gradient(ellipse farthest-side at -35% 112%, #e7eeffb0 0 0.55px, transparent 1.3px 4.3px),
    repeating-radial-gradient(ellipse farthest-side at 125% -22%, #e5baff5c 0 0.85px, transparent 1.45px 5.6px);
  background-size:
    13px 17px,
    23px 19px,
    100% 100%,
    100% 100%;
  mask-image:
    var(--foil-aperture),
    radial-gradient(
      ellipse at var(--mx) var(--my),
      #000 4%,
      #000c 30%,
      transparent 75%
    );
  mask-composite: intersect;
  mix-blend-mode: overlay;
  opacity: 0.12;

  [data-tracking='true'] & {
    opacity: 0.83;
  }
`;

export const Glare = styled.div`
  ${layer}
  background-image:
    radial-gradient(ellipse at var(--mx) var(--my), #fff, #dcf8ff88 14%, #ffb8fa45 29%, #ddd9ff1a 46%, transparent 65%),
    linear-gradient(calc(var(--foil-angle) + 17deg), transparent 31%, #b3baff19 42%, #73d0ff5c 47%, #fff9 49%, #fff1ffae 50%, #f9ccff45 52%, transparent 65%);
  background-position:
    center,
    var(--mx) var(--my);
  background-size:
    100% 100%,
    185% 185%;
  mask-image: var(--foil-aperture);
  mix-blend-mode: screen;
  opacity: 0.055;

  [data-tracking='true'] & {
    opacity: calc(0.38 + 0.34 * var(--lean));
  }
`;

export const Edge = styled.div`
  ${layer}
  inset: 0;
  padding: 5px;
  border-radius: 27px;
  background:
    radial-gradient(
      ellipse at var(--mx) var(--my),
      #fff 2%,
      #fff9 18%,
      transparent 55%
    ),
    conic-gradient(
      from var(--foil-angle) at var(--mx) var(--my),
      #a886ff,
      #91ffef,
      #fff9b1,
      #ff9fe9,
      #93d7ff,
      #a886ff
    );
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  mix-blend-mode: screen;
  opacity: 0.13;

  [data-tracking='true'] & {
    opacity: 0.86;
  }
`;

export const Closeup = styled.dialog`
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: max(8px, env(safe-area-inset-top))
    max(17px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom))
    max(17px, env(safe-area-inset-left));
  border: 0;
  background: transparent;
  overflow: hidden;
  inset: 0;

  &[open] {
    display: grid;
    place-items: center;
  }

  &::backdrop {
    background: rgb(15 12 37 / 20%);
    opacity: 1;
    transition: opacity 400ms cubic-bezier(0.18, 0.77, 0.25, 1);
  }

  @starting-style {
    &[open]::backdrop {
      opacity: 0;
    }
  }

  &[data-closing='true']::backdrop {
    opacity: 0;
  }

  &[data-closing='true'] button {
    pointer-events: none;
  }

  ${reducedMotion(css`
    &::backdrop {
      transition: none;
    }
  `)}
`;

export const CloseupMount = styled.div`
  width: min(560px, calc((100dvh - 48px) * 0.8), 100%);

  @media (orientation: portrait) {
    width: min(560px, calc((100dvh - 132px) * 0.8), 100%);
  }
`;

export const HomeSlot = styled.div<{ $hidden: boolean; $width?: string }>`
  visibility: ${({ $hidden }) => ($hidden ? 'hidden' : 'visible')};
  ${({ $width }) =>
    $width
      ? css`
          width: ${$width};
        `
      : css`
          width: 404.4px;

          ${NAV_MOBILE_MEDIA} {
            width: min(289.9px, calc(var(--story-h, 722px) * 0.41));
            max-width: 100%;
          }
        `}
`;
