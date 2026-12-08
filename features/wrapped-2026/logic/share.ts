import { PATH } from 'consts/urls';
import { COPY, IDENTITY_COPY } from '../copy';
import {
  WRAPPED_MODULES,
  type OperatorStats,
  type WrappedModule,
} from '../data/types';
import { formatBp, formatCount, formatEth } from './format';

export const toModuleSlug = (module: WrappedModule) => module.toLowerCase();

export const parseModuleSlug = (slug: unknown): WrappedModule | null =>
  WRAPPED_MODULES.find((module) => toModuleSlug(module) === slug) ?? null;

export const buildShareUrl = (
  origin: string,
  module: WrappedModule,
  id: string,
) => `${origin}${PATH.WRAPPED_2026_SHARE}/${toModuleSlug(module)}/${id}`;

export const buildTweetUrl = (text: string, url: string) =>
  `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

export const shareStats = (operator: OperatorStats): string[] =>
  [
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

export const topShareStats = (operator: OperatorStats): string[] =>
  shareStats(operator).slice(0, 3);

export const buildTweetText = (operator: OperatorStats): string =>
  `${COPY.tweet.prefix}: ${IDENTITY_COPY[operator.identity].title}. ${topShareStats(operator).join(', ')}`;

export const buildCardFileName = (module: WrappedModule, id: string) =>
  `csm-wrapped-2026-${toModuleSlug(module)}-${id}.png`;
