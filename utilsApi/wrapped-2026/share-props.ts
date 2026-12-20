import { WRAPPED_2026_OG_BASE } from 'consts/wrapped';
import type { ShareCard, WrappedFile } from 'features/wrapped-2026/data/types';
import { buildShareMeta } from 'features/wrapped-2026/logic/share-meta';
import type { PageMeta } from 'types';
import { resolveShareCard } from './share-token';

export type SharePageProps = {
  card: ShareCard;
  meta: PageMeta;
};

export const buildShareProps = (
  file: WrappedFile,
  token: unknown,
  host: string,
): SharePageProps | null => {
  const card = resolveShareCard(file, token);
  if (!card || typeof token !== 'string') return null;
  return {
    card,
    meta: buildShareMeta(card, {
      host,
      token,
      ogBase: WRAPPED_2026_OG_BASE,
    }),
  };
};
