import { createHash } from 'crypto';
import {
  WRAPPED_MODULES,
  type OperatorStats,
  type ShareCard,
  type WrappedFile,
} from 'features/wrapped-2026/data/types';

const TOKEN_LENGTH = 8;
const TOKEN_REGEX = /^[A-Za-z0-9_-]{8}$/;
const WEI_PER_UNIT = 10n ** 14n;

const normalizeRewards = (rewardsWei: string): string => {
  const wei = BigInt(rewardsWei);
  if (wei > 0n && wei < WEI_PER_UNIT) return '1';
  return ((wei / WEI_PER_UNIT) * WEI_PER_UNIT).toString();
};

export const toShareCard = (source: OperatorStats | ShareCard): ShareCard => ({
  identity: source.identity,
  operatorType: source.operatorType,
  activeDays: source.activeDays,
  rewardsWei: normalizeRewards(source.rewardsWei),
  avgPerformanceBp: source.avgPerformanceBp,
  blocksProposed: source.blocksProposed,
  keysUploaded: source.keysUploaded,
});

export const buildShareToken = (source: OperatorStats | ShareCard): string => {
  const card = toShareCard(source);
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
  return createHash('sha256')
    .update(input)
    .digest('base64url')
    .slice(0, TOKEN_LENGTH);
};

export const buildCardMap = (file: WrappedFile): Map<string, ShareCard> => {
  const map = new Map<string, ShareCard>();
  for (const moduleName of WRAPPED_MODULES)
    for (const operator of Object.values(file.operators[moduleName])) {
      const card = toShareCard(operator);
      const token = buildShareToken(card);
      const existing = map.get(token);
      if (existing && JSON.stringify(existing) !== JSON.stringify(card))
        throw new Error('Wrapped share token collision');
      map.set(token, card);
    }
  return map;
};

const cache = new WeakMap<WrappedFile, Map<string, ShareCard>>();

export const resolveShareCard = (
  file: WrappedFile,
  token: unknown,
): ShareCard | null => {
  if (typeof token !== 'string' || !TOKEN_REGEX.test(token)) return null;
  let map = cache.get(file);
  if (!map) {
    map = buildCardMap(file);
    cache.set(file, map);
  }
  return map.get(token) ?? null;
};
