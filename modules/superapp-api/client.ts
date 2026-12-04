import { config } from 'config';

import type {
  ApiModulesResponse,
  ApiModulesStatisticsResponse,
  ApiStatusResponse,
} from './types';

const TIMEOUT_MS = 10_000;

/** Base URL of node-operators-superapp-backend; undefined when not configured */
export const SUPERAPP_API_BASE_URL: string | undefined =
  config.superappApiUrl?.replace(/\/+$/, '') || undefined;

export const isSuperappApiConfigured = Boolean(SUPERAPP_API_BASE_URL);

/** Codes the UI raises itself, next to the RFC 9457 `code` the API sends */
export const SUPERAPP_ERROR_CODES = {
  /** SUPERAPP_API_URL is not set */
  notConfigured: 'not_configured',
  /** The backend serves another chain than the UI's default chain */
  chainMismatch: 'chain_mismatch',
  /** The backend does not report the module this page is about */
  moduleNotFound: 'module_not_found',
  /** A body the UI cannot read: not JSON, or not the documented shape */
  invalidResponse: 'invalid_response',
} as const;

export class SuperappApiError extends Error {
  constructor(
    readonly path: string,
    readonly status: number | null,
    /** Machine-readable `code` of the RFC 9457 problem, when the API sent one */
    readonly code: string | null,
    options?: { cause?: unknown },
  ) {
    const outcome = status === null ? 'request failed' : `HTTP ${status}`;
    const suffix = code ? ` (${code})` : '';
    super(`superapp API ${path}: ${outcome}${suffix}`, options);
    this.name = 'SuperappApiError';
  }
}

const readProblemCode = async (res: Response): Promise<string | null> => {
  try {
    const body: unknown = await res.json();
    return typeof body === 'object' &&
      body !== null &&
      'code' in body &&
      typeof body.code === 'string'
      ? body.code
      : null;
  } catch {
    return null;
  }
};

const getJson = async <T>(path: string): Promise<T> => {
  if (!SUPERAPP_API_BASE_URL) {
    throw new SuperappApiError(path, null, SUPERAPP_ERROR_CODES.notConfigured);
  }
  let res: Response;
  try {
    res = await fetch(`${SUPERAPP_API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (cause) {
    // Network, CORS or timeout: a retry may help
    throw new SuperappApiError(path, null, null, { cause });
  }
  if (!res.ok) {
    throw new SuperappApiError(path, res.status, await readProblemCode(res));
  }
  try {
    return (await res.json()) as T;
  } catch (cause) {
    // A body cut by the timeout, or an HTML page from a proxy: a retry may help
    throw new SuperappApiError(path, null, null, { cause });
  }
};

/**
 * A retry can only help with a network failure, a rate limit or a server
 * error; configuration and data mismatches stay until someone fixes them.
 */
export const isRetryableSuperappError = (error: unknown): boolean => {
  if (!(error instanceof SuperappApiError)) return false;
  if (error.status === null) {
    return (
      error.code === null ||
      !Object.values<string>(SUPERAPP_ERROR_CODES).includes(error.code)
    );
  }
  return error.status === 429 || error.status >= 500;
};

/** Retries a failed query up to twice when a retry can help */
export const retrySuperappQuery = (failureCount: number, error: unknown) =>
  failureCount < 2 && isRetryableSuperappError(error);

// The mappers walk `data`; a body without it would fail there with a TypeError
const withDataList = async <T extends { data: unknown }>(
  path: string,
): Promise<T> => {
  const body = await getJson<T>(path);
  if (typeof body !== 'object' || body === null || !Array.isArray(body.data)) {
    throw new SuperappApiError(
      path,
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    );
  }
  return body;
};

export const getModules = () => withDataList<ApiModulesResponse>('/v1/modules');

export const getModulesStatistics = () =>
  withDataList<ApiModulesStatisticsResponse>('/v1/modules/statistics');

export const getStatus = () => getJson<ApiStatusResponse>('/v1/status');

/**
 * Fails when the backend serves another chain: module ids are per chain, so
 * its answers would land on the wrong modules. A failed status request does
 * not block the page — the module lists come from a separate cache, and the
 * page then trusts its own chain.
 */
export const assertSuperappChain = async (chainId: number): Promise<void> => {
  let status: ApiStatusResponse;
  try {
    status = await getStatus();
  } catch (error) {
    // Only an outage is skipped (network, 429, 5xx — e.g. the Keys API
    // behind /v1/status is down); anything else is a real failure
    if (!isRetryableSuperappError(error)) throw error;
    console.warn('superapp API: chain check skipped, /v1/status failed', error);
    return;
  }
  if (typeof status.chainId !== 'number') {
    throw new SuperappApiError(
      '/v1/status',
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    );
  }
  if (status.chainId !== chainId) {
    throw new SuperappApiError(
      '/v1/status',
      null,
      SUPERAPP_ERROR_CODES.chainMismatch,
    );
  }
};
