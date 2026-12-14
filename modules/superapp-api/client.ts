import { config } from 'config';

import type {
  ApiDuplicateKeysResponse,
  ApiInvalidKeysResponse,
  ApiKeyLookupResponse,
  ApiKeysPageParams,
  ApiKeysSummaryResponse,
  ApiModulesResponse,
  ApiModuleQueueResponse,
  ApiModulesStatisticsResponse,
  ApiOperatorResponse,
  ApiOperatorsResponse,
  ApiOracleReport,
  ApiProtocolStatisticsResponse,
  ApiQueueOperator,
  ApiStatusResponse,
  ApiTvlHistoryResponse,
  ApiTvlHistoryWindow,
  ApiTvlPoint,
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

/** "Not found" `code`s the API sends (404); a state for the screen, not a failure */
export const SUPERAPP_NOT_FOUND_CODES = {
  key: 'key_not_found',
  operator: 'operator_not_found',
  module: 'module_not_found',
} as const;

export const isSuperappNotFound = (
  error: unknown,
  code: (typeof SUPERAPP_NOT_FOUND_CODES)[keyof typeof SUPERAPP_NOT_FOUND_CODES],
): boolean =>
  error instanceof SuperappApiError &&
  error.status === 404 &&
  error.code === code;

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

const request = async (
  path: string,
  accept: string,
  timeoutMs = TIMEOUT_MS,
): Promise<Response> => {
  if (!SUPERAPP_API_BASE_URL) {
    throw new SuperappApiError(path, null, SUPERAPP_ERROR_CODES.notConfigured);
  }
  let res: Response;
  try {
    res = await fetch(`${SUPERAPP_API_BASE_URL}${path}`, {
      headers: { Accept: accept },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (cause) {
    // Network, CORS or timeout: a retry may help
    throw new SuperappApiError(path, null, null, { cause });
  }
  if (!res.ok) {
    throw new SuperappApiError(path, res.status, await readProblemCode(res));
  }
  return res;
};

const getJson = async <T>(path: string): Promise<T> => {
  const res = await request(path, 'application/json');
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

const WEI = /^\d+$/;
const isWei = (value: unknown): value is string =>
  typeof value === 'string' && WEI.test(value);
/** A field older backends do not send: absent is fine, present must be valid */
const isOptional = (value: unknown, check: (value: unknown) => boolean) =>
  value === undefined || check(value);
const isWeiOrNull = (value: unknown) => value === null || isWei(value);
const isOracleReport = (value: unknown) => {
  if (value === null) return true;
  if (typeof value !== 'object' || Array.isArray(value)) return false;
  const { refSlot, timestamp } = value as Partial<ApiOracleReport>;
  return (
    Number.isInteger(refSlot) &&
    (refSlot as number) >= 0 &&
    Number.isInteger(timestamp) &&
    (timestamp as number) > 0
  );
};

/** Every figure the mappers convert, so a bad body fails here and not mid-mapping */
const isProtocolStatistics = (
  body: unknown,
): body is ApiProtocolStatisticsResponse => {
  if (typeof body !== 'object' || body === null) return false;
  const p = body as Partial<ApiProtocolStatisticsResponse>;
  return (
    isWei(p.bufferedEther) &&
    isWei(p.depositableEther) &&
    isWei(p.withdrawalQueue) &&
    isWei(p.totalStake) &&
    isOptional(p.totalPooledEther, isWei) &&
    isOptional(p.totalModulesTvl, isWei) &&
    isOptional(p.totalBondCoverage, isWei) &&
    isOptional(p.oracleReport, isOracleReport) &&
    (p.nextDepositModuleId === null ||
      Number.isInteger(p.nextDepositModuleId)) &&
    Array.isArray(p.modules) &&
    p.modules.every(
      (row) =>
        Number.isInteger(row?.moduleId) &&
        isWei(row?.activeStake) &&
        isOptional(row?.tvl, isWeiOrNull) &&
        isOptional(row?.bondCoverage, isWeiOrNull),
    )
  );
};

/**
 * Buffered and depositable ether, the withdrawal queue, the next deposit
 * module, active stake and TVL (oracle-reported), read from the execution
 * layer. The route needs the
 * backend's EL RPC and can fail (502/503) while the others work.
 */
export const getProtocolStatistics = async () => {
  const path = '/v1/protocol/statistics';
  const body = await getJson<unknown>(path);
  if (!isProtocolStatistics(body)) {
    throw new SuperappApiError(
      path,
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    );
  }
  return body;
};

/**
 * The protocol figures, or null when the route fails: the pages show those
 * fields as not available and keep everything that comes from KAPI.
 */
export const getProtocolStatisticsOrNull = () =>
  getProtocolStatistics().catch((error: unknown) => {
    console.warn('superapp API: protocol statistics unavailable', error);
    return null;
  });

/** Invalid and duplicate key counts per module and in total */
export const getKeysSummary = () =>
  withDataList<ApiKeysSummaryResponse>('/v1/modules/keys/summary');

const isQueueOperator = (value: unknown) => {
  if (value === null) return true;
  if (typeof value !== 'object' || Array.isArray(value)) return false;
  const { operatorIndex, name } = value as Partial<ApiQueueOperator>;
  return isWei(operatorIndex) && (name === null || typeof name === 'string');
};

const isDepositQueue = (value: unknown) => {
  if (value === null) return true;
  if (typeof value !== 'object' || Array.isArray(value)) return false;
  const { keys, eth } = value as Partial<{ keys: unknown; eth: unknown }>;
  return isWei(keys) && isWei(eth);
};

const isModuleQueue = (body: unknown): body is ApiModuleQueueResponse => {
  if (typeof body !== 'object' || body === null) return false;
  const q = body as Partial<ApiModuleQueueResponse>;
  return (
    Number.isInteger(q.moduleId) &&
    isQueueOperator(q.nextOperator) &&
    isDepositQueue(q.depositQueue)
  );
};

/**
 * The deposit queue head and total of one module (CSM, CSM 0x02);
 * `depositQueue: null` for a module without a queue. 404 `module_not_found`,
 * 503 `queue_unavailable` before the first operators snapshot.
 */
export const getModuleQueue = async (moduleId: number) => {
  const path = `/v1/modules/${moduleId}/queue`;
  const body = await getJson<unknown>(path);
  if (!isModuleQueue(body) || body.moduleId !== moduleId) {
    throw new SuperappApiError(
      path,
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    );
  }
  return body;
};

const QUEUE_RETRY_DELAY_MS = 1_000;

/**
 * The queue, or null when the route fails: the page keeps the total from
 * the module counters (depositable keys × 32) and shows the next operator as
 * unavailable. The failure does not fail the page query, so its retry does
 * not run: retryable errors (network, 429, 5xx) are retried here, as
 * `retrySuperappQuery` would.
 */
export const getModuleQueueOrNull = async (
  moduleId: number,
  retryDelayMs = QUEUE_RETRY_DELAY_MS,
) => {
  for (let failureCount = 0; ; failureCount++) {
    try {
      return await getModuleQueue(moduleId);
    } catch (error: unknown) {
      if (!retrySuperappQuery(failureCount, error)) {
        console.warn('superapp API: module queue unavailable', error);
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    }
  }
};

const isTvlHistory = (body: unknown): body is ApiTvlHistoryResponse => {
  if (typeof body !== 'object' || body === null) return false;
  const { points } = body as Partial<ApiTvlHistoryResponse>;
  return (
    Array.isArray(points) &&
    points.every(
      (point: Partial<ApiTvlPoint> | null) =>
        typeof point === 'object' &&
        point !== null &&
        Number.isInteger(point.timestamp) &&
        (point.timestamp as number) > 0 &&
        isWei(point.tvl),
    )
  );
};

const tvlHistoryQuery = ({ from, to }: ApiTvlHistoryWindow) =>
  `?${new URLSearchParams({ from: String(from), to: String(to) })}`;

const getTvlHistory = async (path: string, window: ApiTvlHistoryWindow) => {
  const body = await getJson<unknown>(`${path}${tvlHistoryQuery(window)}`);
  if (!isTvlHistory(body)) {
    throw new SuperappApiError(
      path,
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    );
  }
  return body;
};

/**
 * Lido `totalPooledEther` after each oracle report, one point per UTC day.
 * 503 `tvl_history_unavailable` when the API has no database.
 */
export const getProtocolTvlHistory = (window: ApiTvlHistoryWindow) =>
  getTvlHistory('/v1/protocol/tvl/history', window);

/** A module's CL validator balance per oracle report; starts with StakingRouter v3 */
export const getModuleTvlHistory = (
  moduleId: number,
  window: ApiTvlHistoryWindow,
) => getTvlHistory(`/v1/modules/${moduleId}/tvl/history`, window);

/** One operator; 404 `operator_not_found` or `module_not_found` */
export const getModuleOperator = (moduleId: number, operatorIndex: number) =>
  getJson<ApiOperatorResponse>(
    `/v1/modules/${moduleId}/operators/${operatorIndex}`,
  );

/** Query string of a keys page; only the parameters that are set */
export const keysPageQuery = ({
  operatorIndex,
  limit,
  cursor,
}: ApiKeysPageParams = {}): string => {
  const params = new URLSearchParams();
  if (operatorIndex !== undefined) {
    params.set('operatorIndex', String(operatorIndex));
  }
  if (limit !== undefined) params.set('limit', String(limit));
  if (cursor !== undefined) params.set('cursor', cursor);
  const query = params.toString();
  return query ? `?${query}` : '';
};

export const getInvalidKeys = (moduleId: number, page?: ApiKeysPageParams) =>
  withDataList<ApiInvalidKeysResponse>(
    `/v1/modules/${moduleId}/keys/invalid${keysPageQuery(page)}`,
  );

export const getDuplicateKeys = (moduleId: number, page?: ApiKeysPageParams) =>
  withDataList<ApiDuplicateKeysResponse>(
    `/v1/modules/${moduleId}/keys/duplicates${keysPageQuery(page)}`,
  );

const PUBKEY = /^0x[0-9a-fA-F]{96}$/;

/** Where a key is used; 404 `key_not_found` when no module has it */
export const lookupKey = (pubkey: string) => {
  const key = pubkey.trim();
  if (!PUBKEY.test(key)) {
    // Not a request the API could answer; the form validates before this
    return Promise.reject(
      new SuperappApiError('/v1/keys', 400, 'invalid_pubkey'),
    );
  }
  return withDataList<ApiKeyLookupResponse>(`/v1/keys/${key}`);
};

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

const isOperatorsResponse = (body: unknown): body is ApiOperatorsResponse => {
  if (typeof body !== 'object' || body === null) return false;
  const p = body as Partial<ApiOperatorsResponse>;
  return (
    Array.isArray(p.data) &&
    Number.isInteger(p.total) &&
    Number.isInteger(p.page) &&
    Number.isInteger(p.pages) &&
    p.data.every(
      (row) =>
        Number.isInteger(row?.moduleId) &&
        /^\d+$/.test(String(row?.operatorIndex)) &&
        typeof row?.name === 'string' &&
        typeof row?.rewardAddress === 'string' &&
        [
          row.activeKeys,
          row.activeStake,
          row.depositableKeys,
          row.depositableStake,
          row.exitedKeys,
          row.exitedStake,
        ].every(isWei) &&
        (row.issues === null ||
          (Number.isInteger(row.issues?.invalidKeys) &&
            Number.isInteger(row.issues?.duplicateKeys) &&
            Number.isInteger(row.issues?.total))),
    )
  );
};

/**
 * One page of the operators list. `params` carries pagination, filters,
 * search and sort as the API names them (repeatable `moduleId`, `type`,
 * `issueType`). A page past the end is an empty page, not an error.
 */
export const getOperators = async (params: URLSearchParams) => {
  const path = `/v1/operators?${params}`;
  const body = await getJson<unknown>(path);
  if (!isOperatorsResponse(body)) {
    throw new SuperappApiError(
      '/v1/operators',
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    );
  }
  return body;
};

const CSV_TIMEOUT_MS = 60_000;

/**
 * The same filtered and sorted set as CSV, without pagination (up to 50,000
 * rows; more is `413 csv_too_large`). The API neutralises formula-like cells.
 */
export const getOperatorsCsv = async (params: URLSearchParams) => {
  const csvParams = new URLSearchParams(params);
  csvParams.delete('page');
  csvParams.delete('pageSize');
  csvParams.set('format', 'csv');
  const res = await request(
    `/v1/operators?${csvParams}`,
    'text/csv',
    CSV_TIMEOUT_MS,
  );
  try {
    return await res.blob();
  } catch (cause) {
    throw new SuperappApiError('/v1/operators', null, null, { cause });
  }
};
