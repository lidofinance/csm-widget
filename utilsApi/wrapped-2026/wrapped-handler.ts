import type { NextApiRequest, NextApiResponse } from 'next';
import {
  WRAPPED_MODULES,
  type WrappedApiResponse,
  type WrappedFile,
  type WrappedModule,
} from 'features/wrapped-2026/data/types';
import { getServerConfig } from '../server-config';
import { getShareToken } from './share-token';
import { findOperator, wrappedStats } from './stats-file';

const ID_REGEX = /^\d{1,9}$/;

const isModule = (value: unknown): value is WrappedModule =>
  typeof value === 'string' &&
  (WRAPPED_MODULES as readonly string[]).includes(value);

export const createWrappedHandler =
  (file: WrappedFile, getSecret: () => string | undefined) =>
  async (req: NextApiRequest, res: NextApiResponse) => {
    const { module, id } = req.query;

    if (!isModule(module) || typeof id !== 'string' || !ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid module or id' });
      return;
    }

    const normalizedId = String(Number(id));
    const operator = findOperator(file, module, normalizedId);
    const shareToken = operator
      ? getShareToken(file, getSecret(), module, normalizedId)
      : null;

    const body: WrappedApiResponse = {
      network: file.network,
      operator,
      shareToken,
    };
    res.status(200).json(body);
  };

export const wrappedHandler = createWrappedHandler(
  wrappedStats,
  () => getServerConfig().wrappedShareSecret,
);
