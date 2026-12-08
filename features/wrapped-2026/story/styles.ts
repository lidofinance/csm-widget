import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';

export const StoryFrame = styled.div`
  && {
    width: min(1000px, calc(100vw - 2 * var(--layout-side-width) - 64px));
  }
  aspect-ratio: 4 / 3;
  align-self: center;
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  color: #f9faff;
  font-family: Manrope, sans-serif;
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

  ${NAV_MOBILE_MEDIA} {
    && {
      width: calc(100% + 2 * var(--layout-gutter));
    }
    margin-inline: calc(-1 * var(--layout-gutter));
    aspect-ratio: auto;
    min-height: max(844px, calc(100dvh - 64px));
    border-radius: 0;
    padding-inline: 27px;
  }
`;

export const PillButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  width: 218px;
  padding: 0;
  border: 0;
  border-radius: 24px;
  background: #fff;
  color: #000;
  font:
    700 14px/20px Manrope,
    sans-serif;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }

  svg {
    width: 20px;
    height: 20px;
  }

  ${NAV_MOBILE_MEDIA} {
    flex: 1;
    width: auto;
    height: 46px;
  }
`;

export const CircleButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1px solid #fff;
  border-radius: 24px;
  background: transparent;
  color: #fff;
  cursor: pointer;

  svg {
    width: 20px;
    height: 20px;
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

export const MetricValue = styled.div<{ $size?: number }>`
  font-weight: 800;
  font-size: ${({ $size = 100 }) => $size}px;
  line-height: 1;
  letter-spacing: -5.6px;
  background-image: linear-gradient(
    28.04deg,
    #f5fdff 6.53%,
    rgba(226, 245, 255, 0.4) 50.18%,
    rgba(218, 226, 252, 0.3) 109.2%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;

  ${NAV_MOBILE_MEDIA} {
    font-size: ${({ $size = 100 }) => Math.round($size * 0.7)}px;
    letter-spacing: -3.5px;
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
    font-size: 17px;
    line-height: 20px;
    letter-spacing: -0.34px;
    text-align: center;
  }
`;
