import { CSSProperties, FC, useContext, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { REWIND_SEGMENT_MS, REWIND_STAGGER_MS } from '../logic/story-nav';
import { drain, EASE, PlaybackClockContext } from './motion';

const Bar = styled.div`
  position: absolute;
  top: 24px;
  left: 40px;
  right: 40px;
  display: flex;
  gap: 8px;
  z-index: 1;

  ${NAV_MOBILE_MEDIA} {
    top: 8px;
    left: 27px;
    right: 27px;
    gap: 5px;
  }
`;

const Hit = styled.button`
  flex: 1;
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  &:disabled {
    cursor: default;
  }

  &:focus-visible > span {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }
`;

const Track = styled.span`
  display: block;
  flex: 1;
  height: 4px;
  border-radius: 2px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.18);

  ${NAV_MOBILE_MEDIA} {
    height: 3px;
  }
`;

const Fill = styled.span<{ $done?: boolean }>`
  display: block;
  height: 100%;
  background: #fff;
  transform-origin: left;
  transform: scaleX(${({ $done }) => ($done ? 1 : 0)});

  [data-rewinding] & {
    transform-origin: right;
    animation: ${drain} ${REWIND_SEGMENT_MS}ms ${EASE}
      calc(var(--i) * ${REWIND_STAGGER_MS}ms) both;
  }
`;

const ActiveFill: FC<{ duration: number | null }> = ({ duration }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const clock = useContext(PlaybackClockContext);

  useEffect(() => {
    const paint = (ms: number) => {
      if (!ref.current) return;
      const ratio = duration ? Math.min(ms / duration, 1) : 1;
      ref.current.style.transform = `scaleX(${ratio})`;
    };
    if (!clock) {
      paint(duration ?? 0);
      return;
    }
    return clock.subscribe(paint);
  }, [clock, duration]);

  return <Fill ref={ref} />;
};

type ProgressBarProps = {
  count: number;
  index: number;
  duration: number | null;
  canJump: boolean;
  rewinding: boolean;
  onJump: (index: number) => void;
};

export const ProgressBar: FC<ProgressBarProps> = ({
  count,
  index,
  duration,
  canJump,
  rewinding,
  onJump,
}) => (
  <Bar data-story-chrome data-rewinding={rewinding || undefined}>
    {Array.from({ length: count }, (_, i) => (
      <Hit
        key={i}
        type="button"
        aria-label={`Go to story ${i + 1}`}
        aria-current={i === index ? 'step' : undefined}
        disabled={!canJump}
        style={{ '--i': count - 1 - i } as CSSProperties}
        onClick={() => onJump(i)}
      >
        <Track>
          {i === index ? (
            <ActiveFill duration={duration} />
          ) : (
            <Fill $done={i < index} />
          )}
        </Track>
      </Hit>
    ))}
  </Bar>
);
