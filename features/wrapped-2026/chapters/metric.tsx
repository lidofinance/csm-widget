import { FC } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { MetricLabel, MetricValue } from '../story/styles';

const Pair = styled.div<{ $stacked: boolean }>`
  display: flex;
  flex-direction: ${({ $stacked }) => ($stacked ? 'column' : 'row')};
  gap: 40px;

  ${NAV_MOBILE_MEDIA} {
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }
`;

const Cell = styled.div`
  min-width: 0;
`;

type MetricProps = { value: string; label: string; size?: number };

export const Metric: FC<MetricProps> = ({ value, label, size }) => (
  <Cell>
    <MetricValue $size={size}>{value}</MetricValue>
    <MetricLabel>{label}</MetricLabel>
  </Cell>
);

export const MetricPair: FC<{
  metrics: (MetricProps | false)[];
  stacked?: boolean;
}> = ({ metrics, stacked = false }) => (
  <Pair $stacked={stacked}>
    {metrics
      .filter((m): m is MetricProps => !!m)
      .map((m) => (
        <Metric key={m.label} {...m} />
      ))}
  </Pair>
);
