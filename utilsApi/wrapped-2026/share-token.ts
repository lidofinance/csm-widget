import { createHmac } from 'crypto';
import {
  WRAPPED_MODULES,
  type WrappedFile,
  type WrappedModule,
} from 'features/wrapped-2026/data/types';

const TOKEN_REGEX = /^[A-Za-z0-9_-]{16}$/;

export type TokenTarget = { module: WrappedModule; id: string };

export const buildShareToken = (
  secret: string,
  module: WrappedModule,
  id: string,
): string =>
  createHmac('sha256', secret)
    .update(`${module}:${id}`)
    .digest('base64url')
    .slice(0, 16);

export const buildTokenMap = (
  file: WrappedFile,
  secret: string,
): Map<string, TokenTarget> => {
  const map = new Map<string, TokenTarget>();
  for (const moduleName of WRAPPED_MODULES)
    for (const id of Object.keys(file.operators[moduleName])) {
      const token = buildShareToken(secret, moduleName, id);
      if (map.has(token)) throw new Error('Wrapped share token collision');
      map.set(token, { module: moduleName, id });
    }
  return map;
};

const cache = new WeakMap<WrappedFile, Map<string, Map<string, TokenTarget>>>();

const tokenMapFor = (file: WrappedFile, secret: string) => {
  const bySecret = cache.get(file) ?? new Map();
  cache.set(file, bySecret);
  let map = bySecret.get(secret);
  if (!map) {
    map = buildTokenMap(file, secret);
    bySecret.set(secret, map);
  }
  return map;
};

export const resolveShareToken = (
  file: WrappedFile,
  secret: string | undefined,
  token: unknown,
): TokenTarget | null => {
  if (!secret || typeof token !== 'string' || !TOKEN_REGEX.test(token))
    return null;
  return tokenMapFor(file, secret).get(token) ?? null;
};

export const getShareToken = (
  file: WrappedFile,
  secret: string | undefined,
  module: WrappedModule,
  id: string,
): string | null => {
  if (!secret || !Object.hasOwn(file.operators[module], id)) return null;
  return buildShareToken(secret, module, id);
};
