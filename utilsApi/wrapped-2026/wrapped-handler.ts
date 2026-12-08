import type { NextApiRequest, NextApiResponse } from 'next';
import type {
  WrappedApiResponse,
  WrappedFile,
  WrappedModule,
} from 'features/wrapped-2026/data/types';
import stats from './stats.json';

const MODULES: readonly string[] = ['CSM', 'CSM_02'] satisfies WrappedModule[];
const ID_REGEX = /^\d{1,9}$/;

const isModule = (value: unknown): value is WrappedModule =>
  typeof value === 'string' && MODULES.includes(value);

export const createWrappedHandler =
  (file: WrappedFile) => async (req: NextApiRequest, res: NextApiResponse) => {
    const { module, id } = req.query;

    if (!isModule(module) || typeof id !== 'string' || !ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid module or id' });
      return;
    }

    const key = String(Number(id));
    const byId = file.operators[module];
    const operator = Object.prototype.hasOwnProperty.call(byId, key)
      ? byId[key]
      : null;

    const body: WrappedApiResponse = { network: file.network, operator };
    res.status(200).json(body);
  };

export const wrappedHandler = createWrappedHandler(
  stats as unknown as WrappedFile,
);
