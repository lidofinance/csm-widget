import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { RING_MONTHS, RING_REFLECTION } from '../assets';

const Outer = styled.div`
  --ring: 440px;
  position: relative;
  width: var(--ring);
  height: var(--ring);

  ${NAV_MOBILE_MEDIA} {
    --ring: clamp(120px, calc(var(--story-h) * 0.6176 - 110px), 336px);
  }
`;

const Inner = styled.div`
  position: absolute;
  inset: 0;

  img {
    position: absolute;
    display: block;
  }
`;

const BEST_FILTER =
  'drop-shadow(0 0 14px rgba(158, 255, 214, 0.7)) hue-rotate(-40deg) saturate(1.4) brightness(1.1)';

const u = (n: number) => `calc(var(--ring) * ${n / 440})`;

type CalendarRingProps = {
  monthly: (number | null)[];
  best: number | null;
};

export const CalendarRing: FC<CalendarRingProps> = ({ monthly, best }) => (
  <Outer>
    <Inner>
      <img
        src={RING_REFLECTION}
        alt=""
        style={{ left: u(63), top: u(347), width: u(314), height: u(44) }}
      />
      {RING_MONTHS.map(({ src, flip, x, y, w, h }, i) => (
        <img
          key={i}
          src={src}
          alt=""
          style={{
            left: u(x),
            top: u(y),
            width: u(w),
            height: u(h),
            opacity: monthly[i] === null ? 0.35 : 1,
            transform: flip ? 'scaleY(-1)' : undefined,
            filter: best === i + 1 ? BEST_FILTER : undefined,
          }}
        />
      ))}
    </Inner>
  </Outer>
);
