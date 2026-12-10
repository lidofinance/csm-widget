import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { RING_MONTHS, RING_REFLECTION } from '../assets';

const Outer = styled.div`
  position: relative;
  width: 440px;
  height: 440px;

  ${NAV_MOBILE_MEDIA} {
    width: 336px;
    height: 336px;
  }
`;

const Inner = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  width: 440px;
  height: 440px;
  transform-origin: top left;

  ${NAV_MOBILE_MEDIA} {
    transform: scale(0.7636);
  }

  img {
    position: absolute;
    display: block;
  }
`;

const BEST_FILTER =
  'drop-shadow(0 0 14px rgba(158, 255, 214, 0.7)) hue-rotate(-40deg) saturate(1.4) brightness(1.1)';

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
        style={{ left: 63, top: 347, width: 314, height: 44 }}
      />
      {RING_MONTHS.map(({ src, flip, x, y, w, h }, i) => (
        <img
          key={i}
          src={src}
          alt=""
          style={{
            left: x,
            top: y,
            width: w,
            height: h,
            opacity: monthly[i] === null ? 0.35 : 1,
            transform: flip ? 'scaleY(-1)' : undefined,
            filter: best === i + 1 ? BEST_FILTER : undefined,
          }}
        />
      ))}
    </Inner>
  </Outer>
);
