import { sha256, toBytes } from 'viem';
import type { ShareCard } from '../data/types';

const WEI_PER_UNIT = 10n ** 14n;
const TOKEN_BYTES = 6;

const normalizeRewards = (rewardsWei: string): string => {
  const wei = BigInt(rewardsWei);
  if (wei > 0n && wei < WEI_PER_UNIT) return '1';
  return ((wei / WEI_PER_UNIT) * WEI_PER_UNIT).toString();
};

export const toShareCard = (source: ShareCard): ShareCard => ({
  identity: source.identity,
  operatorType: source.operatorType,
  activeDays: source.activeDays,
  rewardsWei: normalizeRewards(source.rewardsWei),
  avgPerformanceBp: source.avgPerformanceBp,
  blocksProposed: source.blocksProposed,
  keysUploaded: source.keysUploaded,
});

export const hashShareCard = (card: ShareCard): string => {
  // label and field order are the link format: changing them breaks issued links
  const input = `wrapped-2026-card:${JSON.stringify([
    card.identity,
    card.operatorType,
    card.activeDays,
    card.rewardsWei,
    card.avgPerformanceBp,
    card.blocksProposed,
    card.keysUploaded,
  ])}`;
  const bytes = sha256(toBytes(input), 'bytes').slice(0, TOKEN_BYTES);
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

export const buildShareToken = (source: ShareCard): string =>
  hashShareCard(toShareCard(source));
