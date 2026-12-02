import { IconArrowDown, IconArrowUp, Tag } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { formatShare } from 'utils/formatters';

/** "0.31% higher than network"; hidden when the delta rounds to zero */
export const DeltaTag: FC<{ delta: number }> = ({ delta }) => {
  if (!Number.isFinite(delta)) return null;
  const label = formatShare(Math.abs(delta), 2);
  if (label === formatShare(0, 2)) return null;

  return (
    <Tag
      variant={delta > 0 ? 'success' : 'error'}
      icon={delta > 0 ? <IconArrowUp /> : <IconArrowDown />}
    >
      {label} {delta > 0 ? 'higher' : 'lower'} than network
    </Tag>
  );
};
