import { COPY } from '../copy';
import type { OperatorStats } from '../data/types';
import { formatBp, formatCount, formatEth, formatInt } from './format';

type CardMetric = { label: string; value: string };

export type CardFields = { summary: string[]; metrics: CardMetric[] };

export const cardFields = (operator: OperatorStats): CardFields => ({
  summary: [
    operator.activeDays > 0 &&
      formatCount(operator.activeDays, COPY.card.daysValidated),
    BigInt(operator.rewardsWei) > 0n &&
      COPY.card.ethEarned(formatEth(operator.rewardsWei)),
  ].filter((line): line is string => !!line),
  metrics: (
    [
      operator.avgPerformanceBp !== null && {
        label: COPY.card.avgPerformance,
        value: formatBp(operator.avgPerformanceBp),
      },
      operator.blocksProposed > 0 && {
        label: COPY.card.blocksProposed,
        value: formatInt(operator.blocksProposed),
      },
      operator.keysUploaded > 0 && {
        label: COPY.card.keysManaged,
        value: formatInt(operator.keysUploaded),
      },
    ] as (CardMetric | false)[]
  ).filter((metric): metric is CardMetric => !!metric),
});
