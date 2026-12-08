import { useEffect } from 'react';
import {
  CARD_DROP,
  CARD_LAYERS,
  CHAPTER_ART,
  COVER_SPARKLE,
  IDENTITY_ART,
  RING_MONTHS,
  RING_REFLECTION,
  TYPE_ART,
  YEAR_OUTLINE,
} from '../assets';
import type { Identity, OperatorType, WrappedApiResponse } from '../data/types';
import { buildChapters } from '../logic/chapters';

export const cardArtUrls = (
  identity: Identity,
  operatorType?: OperatorType | null,
): string[] => {
  const layers = CARD_LAYERS[identity];
  const urls = [
    layers.foil,
    layers.refraction,
    layers.orbitBack,
    IDENTITY_ART[identity].src,
    layers.orbitFront,
    layers.glintHalo,
    layers.glint,
    layers.keyline,
    CARD_DROP,
  ];
  if (operatorType) urls.push(layers.typeBadge[operatorType]);
  return urls;
};

export const storyArtUrls = (
  data: WrappedApiResponse | undefined,
): string[] => {
  const urls = [CHAPTER_ART.cover.src, COVER_SPARKLE, YEAR_OUTLINE];
  const operator = data?.operator;

  if (data && operator) {
    const { identity, operatorType } = operator;
    for (const id of buildChapters(data)) {
      switch (id) {
        case 'time':
        case 'keys':
        case 'blocks':
        case 'eth':
        case 'top':
        case 'journey':
          urls.push(CHAPTER_ART[id].src);
          break;
        case 'performance':
          urls.push(...RING_MONTHS.map(({ src }) => src), RING_REFLECTION);
          break;
        case 'type':
          if (operatorType) urls.push(TYPE_ART[operatorType].src);
          break;
        case 'identity':
          urls.push(IDENTITY_ART[identity].src);
          break;
        case 'collectible':
          urls.push(...cardArtUrls(identity, operatorType));
          break;
        case 'cover':
        case 'no-data':
          break;
      }
    }
  }

  return [...new Set(urls)];
};

const cache = new Map<string, HTMLImageElement>();

export const preloadImages = (urls: string[]) => {
  if (typeof window === 'undefined') return;
  for (const url of urls) {
    if (cache.has(url)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    img.decode().catch(() => {});
    cache.set(url, img);
  }
};

export const usePreloadStoryArt = (data: WrappedApiResponse | undefined) => {
  useEffect(() => preloadImages(storyArtUrls(data)), [data]);
};
