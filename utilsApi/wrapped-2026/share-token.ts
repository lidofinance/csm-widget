import {
  WRAPPED_MODULES,
  type ShareCard,
  type WrappedFile,
} from 'features/wrapped-2026/data/types';
import {
  hashShareCard,
  toShareCard,
} from 'features/wrapped-2026/logic/share-token';
import archive1208 from './archive/2026-12-08.json';
import archive1221 from './archive/2026-12-21.json';

const TOKEN_REGEX = /^[A-Za-z0-9_-]{8}$/;

const addCard = (map: Map<string, ShareCard>, source: ShareCard) => {
  const card = toShareCard(source);
  const token = hashShareCard(card);
  const existing = map.get(token);
  if (existing && JSON.stringify(existing) !== JSON.stringify(card))
    throw new Error('Wrapped share token collision');
  map.set(token, card);
};

export const buildCardMap = (file: WrappedFile): Map<string, ShareCard> => {
  const map = new Map<string, ShareCard>();
  for (const moduleName of WRAPPED_MODULES)
    for (const operator of Object.values(file.operators[moduleName]))
      addCard(map, operator);
  return map;
};

type ArchiveSnapshot = { generatedAt: string; cards: ShareCard[] };

// add the outgoing stats.json snapshot here before replacing it
const ARCHIVE = [archive1208, archive1221] as unknown as ArchiveSnapshot[];

let archiveMap: Map<string, ShareCard> | undefined;

const getArchiveMap = (): Map<string, ShareCard> => {
  if (!archiveMap) {
    archiveMap = new Map();
    for (const snapshot of ARCHIVE)
      for (const card of snapshot.cards) addCard(archiveMap, card);
  }
  return archiveMap;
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
  return map.get(token) ?? getArchiveMap().get(token) ?? null;
};
