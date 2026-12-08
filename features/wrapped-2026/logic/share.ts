import { PATH } from 'consts/urls';
import { COPY, IDENTITY_COPY } from '../copy';
import type { OperatorStats, WrappedModule } from '../data/types';
import { formatBp, formatCount, formatEth } from './format';

const ID_REGEX = /^\d{1,9}$/;

export const buildShareUrl = (
  origin: string,
  module: WrappedModule,
  id: string,
) => `${origin}${PATH.WRAPPED_2026_SHARE}?module=${module}&id=${id}`;

export const buildTweetUrl = (text: string, url: string) =>
  `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

export const buildTweetText = (operator: OperatorStats): string => {
  const stats = [
    operator.activeDays > 0 &&
      formatCount(operator.activeDays, COPY.card.daysValidated),
    BigInt(operator.rewardsWei) > 0n &&
      `${formatEth(operator.rewardsWei)} ${COPY.tweet.ethEarned}`,
    operator.avgPerformanceBp !== null &&
      `${formatBp(operator.avgPerformanceBp)} ${COPY.tweet.avgPerformance}`,
    operator.blocksProposed > 0 &&
      formatCount(operator.blocksProposed, COPY.tweet.blocksProposed),
    operator.keysUploaded > 0 &&
      formatCount(operator.keysUploaded, COPY.tweet.keysUploaded),
  ].filter((s): s is string => !!s);

  return `${COPY.tweet.prefix}: ${IDENTITY_COPY[operator.identity].title}. ${stats.slice(0, 3).join(', ')}`;
};

export const buildCardFileName = (module: WrappedModule, id: string) =>
  `csm-wrapped-2026-${module.toLowerCase()}-${id}.png`;

export const parseShareParams = (
  query: Record<string, unknown>,
): { module: WrappedModule; id: string } | null => {
  const { module, id } = query;
  if (module !== 'CSM' && module !== 'CSM_02') return null;
  if (typeof id !== 'string' || !ID_REGEX.test(id)) return null;
  return { module, id: String(Number(id)) };
};
