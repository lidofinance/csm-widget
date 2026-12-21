import type { WrappedApiResponse } from '../data/types';

export type ChapterId =
  | 'cover'
  | 'time'
  | 'keys'
  | 'blocks'
  | 'eth'
  | 'performance'
  | 'top'
  | 'journey'
  | 'type'
  | 'identity'
  | 'collectible'
  | 'no-data';

const TOP_BUCKETS = [5, 10, 25] as const;

export const topBucket = (
  percentile: number | null,
): (typeof TOP_BUCKETS)[number] | null =>
  percentile === null
    ? null
    : (TOP_BUCKETS.find((bucket) => percentile <= bucket) ?? null);

export const buildChapters = ({
  network,
  operator,
}: WrappedApiResponse): ChapterId[] => {
  if (!operator) return ['cover', 'no-data'];

  const rules: [ChapterId, boolean][] = [
    ['cover', true],
    ['time', operator.activeDays > 0],
    ['keys', operator.keysUploaded > 0],
    ['blocks', operator.blocksProposed > 0],
    ['eth', BigInt(operator.rewardsWei) > 0n],
    ['performance', operator.avgPerformanceBp !== null],
    ['top', topBucket(operator.performancePercentile) !== null],
    ['journey', (operator.queueDays ?? 0) > 0 || operator.strikes > 0],
    [
      'type',
      !!operator.operatorType && !!network[operator.operatorType].operators,
    ],
    ['identity', true],
    ['collectible', true],
  ];

  return rules.filter(([, shown]) => shown).map(([id]) => id);
};
