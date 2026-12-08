import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';

const Bar = styled.div`
  position: absolute;
  top: 34px;
  left: 40px;
  right: 40px;
  display: flex;
  gap: 8px;
  z-index: 1;

  ${NAV_MOBILE_MEDIA} {
    top: 18px;
    left: 27px;
    right: 27px;
    gap: 5px;
  }
`;

const Segment = styled.div<{ $active: boolean }>`
  flex: 1;
  height: 4px;
  border-radius: 2px;
  background: ${({ $active }) => ($active ? '#fff' : 'rgba(255, 255, 255, 0.18)')};

  ${NAV_MOBILE_MEDIA} {
    height: 3px;
  }
`;

type ProgressBarProps = { count: number; index: number };

export const ProgressBar: FC<ProgressBarProps> = ({ count, index }) => (
  <Bar>
    {Array.from({ length: count }, (_, i) => (
      <Segment key={i} $active={i <= index} />
    ))}
  </Bar>
);
