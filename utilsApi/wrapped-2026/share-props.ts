import { WRAPPED_2026_OG_BASE } from 'consts/wrapped';
import type {
  OperatorStats,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import { buildShareMeta } from 'features/wrapped-2026/logic/share-meta';
import type { PageMeta } from 'types';
import { resolveShareToken } from './share-token';
import { findOperator } from './stats-file';

export type ShareParams = { token: string };

export type SharePageProps = {
  operator: OperatorStats;
  meta: PageMeta;
};

export const buildShareProps = (
  file: WrappedFile,
  secret: string | undefined,
  params: Partial<ShareParams>,
  host: string,
): SharePageProps | null => {
  const target = resolveShareToken(file, secret, params.token);
  if (!target) return null;
  const operator = findOperator(file, target.module, target.id);
  if (!operator || !params.token) return null;
  return {
    operator,
    meta: buildShareMeta(operator, {
      host,
      token: params.token,
      ogBase: WRAPPED_2026_OG_BASE,
    }),
  };
};
