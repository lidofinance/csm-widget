import {
  WRAPPED_MODULES,
  type ShareCard,
  type WrappedFile,
} from 'features/wrapped-2026/data/types';
import {
  hashShareCard,
  toShareCard,
} from 'features/wrapped-2026/logic/share-token';

const TOKEN_REGEX = /^[A-Za-z0-9_-]{8}$/;

export const buildCardMap = (file: WrappedFile): Map<string, ShareCard> => {
  const map = new Map<string, ShareCard>();
  for (const moduleName of WRAPPED_MODULES)
    for (const operator of Object.values(file.operators[moduleName])) {
      const card = toShareCard(operator);
      const token = hashShareCard(card);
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
