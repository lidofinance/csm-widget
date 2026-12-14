import { AreaSparkline, type SeriesPoint } from 'shared/components/charts';
import { formatDate } from 'utils';
import { formatInteger } from 'utils/formatters';
import { FC } from 'react';
import { useTvlHistory } from '../hooks/use-tvl-history';
import type { OverviewModuleKey } from '../types';

// Figma "Total volume" card
const CHART_HEIGHT = 142;

const describe = (title: string, points: readonly SeriesPoint[]) => {
  const first = points[0];
  const last = points[points.length - 1];
  const date = (p: SeriesPoint) => formatDate(p.timestamp, 'd MMM yyyy');
  return `${title} from ${date(first)} to ${date(last)}: ${formatInteger(first.value)} to ${formatInteger(last.value)} ETH`;
};

/**
 * The TVL trend for a stat card: the protocol, or `module`. The space is
 * kept while loading, after a failure and for an empty series, so the card
 * does not change size; only a series of two or more points draws a chart.
 */
export const TvlChart: FC<{ title: string; module?: OverviewModuleKey }> = ({
  title,
  module,
}) => {
  const { data } = useTvlHistory(module);
  return (
    <div style={{ height: CHART_HEIGHT }}>
      {data && data.length > 1 && (
        <AreaSparkline
          points={data}
          height={CHART_HEIGHT}
          label={describe(title, data)}
        />
      )}
    </div>
  );
};
