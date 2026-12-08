import { WRAPPED_2026_OG_BASE } from 'consts/wrapped';
import type {
  OperatorStats,
  WrappedFile,
  WrappedModule,
} from 'features/wrapped-2026/data/types';
import { parseModuleSlug } from 'features/wrapped-2026/logic/share';
import { buildShareMeta } from 'features/wrapped-2026/logic/share-meta';
import type { PageMeta } from 'types';
import { findOperator } from './stats-file';

export type ShareParams = { module: string; id: string };

export type SharePageProps = {
  module: WrappedModule;
  id: string;
  operator: OperatorStats;
  meta: PageMeta;
};

export const buildShareProps = (
  file: WrappedFile,
  params: Partial<ShareParams>,
  host: string,
): SharePageProps | null => {
  const moduleName = parseModuleSlug(params.module);
  const id = params.id;
  if (!moduleName || !id) return null;
  const operator = findOperator(file, moduleName, id);
  if (!operator) return null;
  return {
    module: moduleName,
    id,
    operator,
    meta: buildShareMeta(operator, {
      host,
      module: moduleName,
      id,
      ogBase: WRAPPED_2026_OG_BASE,
    }),
  };
};
