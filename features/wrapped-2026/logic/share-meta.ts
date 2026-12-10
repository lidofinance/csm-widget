import type { PageMeta } from 'types';
import { IDENTITY_COPY } from '../copy';
import type { Identity, OperatorStats, WrappedModule } from '../data/types';
import { toModuleSlug, topShareStats } from './share';

export const OG_IMAGES: Record<Identity, string> = {
  PROOF_OF_COOL: 'wrapped-2026/og/proof-of-cool.png',
  BLOCK_WHISPERER: 'wrapped-2026/og/block-whisperer.png',
  SLOT_SPOTTER: 'wrapped-2026/og/slot-spotter.png',
  BLOCK_ROMANTIC: 'wrapped-2026/og/block-romantic.png',
  KEY_MULTIPLIER: 'wrapped-2026/og/key-multiplier.png',
  KEY_PERSONALITY: 'wrapped-2026/og/key-personality.png',
  EPOCH_OPTIMIST: 'wrapped-2026/og/epoch-optimist.png',
};

// bump when an image changes: X caches the card per URL
export const OG_IMAGE_VERSION = 1;

type ShareMetaTarget = {
  host: string;
  module: WrappedModule;
  id: string;
  ogBase: string | null;
};

const ogImageUrl = (
  operator: OperatorStats,
  { host, module, id, ogBase }: ShareMetaTarget,
): string =>
  ogBase
    ? `${ogBase}/${toModuleSlug(module)}/${id}.png`
    : `${host}/${OG_IMAGES[operator.identity]}`;

export const buildShareMeta = (
  operator: OperatorStats,
  target: ShareMetaTarget,
): PageMeta => ({
  title: `${IDENTITY_COPY[operator.identity].title} · CSM Wrapped 2026`,
  description: topShareStats(operator).join(' · '),
  image: `${ogImageUrl(operator, target)}?v=${OG_IMAGE_VERSION}`,
  noindex: true,
});
