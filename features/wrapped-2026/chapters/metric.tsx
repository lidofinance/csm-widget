import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { countUp } from '../logic/count-up';
import { MetricLabel, MetricValue, VisuallyHidden } from '../story/styles';
import { useCountUp } from './use-count-up';

const Pair = styled.div<{ $stacked: boolean }>`
  display: flex;
  flex-direction: ${({ $stacked }) => ($stacked ? 'column' : 'row')};
  gap: 40px;

  ${NAV_MOBILE_MEDIA} {
    flex-direction: column;
    align-items: center;
    gap: clamp(10px, calc(var(--story-h) * 0.03), 24px);
  }
`;

const Cell = styled.div`
  min-width: 0;
`;

const Digits = styled.span`
  font-variant-numeric: tabular-nums;
`;

type MetricProps = { value: string; label: string; size?: number };

export const Metric: FC<MetricProps & { order?: number }> = ({
  value,
  label,
  size,
  order = 0,
}) => {
  const ref = useCountUp(value, order);

  return (
    <Cell>
      <MetricValue $size={size}>
        <Digits ref={ref} aria-hidden>
          {countUp(value, 0)}
        </Digits>
        <VisuallyHidden as="span">{value}</VisuallyHidden>
      </MetricValue>
      <MetricLabel>{label}</MetricLabel>
    </Cell>
  );
};

export const MetricPair: FC<{
  metrics: (MetricProps | false)[];
  stacked?: boolean;
}> = ({ metrics, stacked = false }) => (
  <Pair $stacked={stacked}>
    {metrics
      .filter((m): m is MetricProps => !!m)
      .map((m, order) => (
        <Metric key={m.label} order={order} {...m} />
      ))}
  </Pair>
);
