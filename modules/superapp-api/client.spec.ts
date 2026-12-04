import {
  assertSuperappChain,
  getModules,
  isRetryableSuperappError,
  SUPERAPP_ERROR_CODES,
  SuperappApiError,
} from './client';

vi.mock('config', () => ({
  config: { superappApiUrl: 'https://superapp.test/' },
}));

const respond = (body: string, status = 200) =>
  vi.fn().mockResolvedValue(
    new Response(body, {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

const codeOf = (promise: Promise<unknown>) =>
  promise.then(
    () => 'resolved',
    (error: SuperappApiError) => [error.status, error.code],
  );

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('isRetryableSuperappError', () => {
  it.each([
    [new SuperappApiError('/x', null, null), true],
    [new SuperappApiError('/x', 503, null), true],
    [new SuperappApiError('/x', 429, 'rate_limited'), true],
    [new SuperappApiError('/x', 400, 'bad_request'), false],
    [new SuperappApiError('/x', 404, null), false],
    [
      new SuperappApiError('/x', null, SUPERAPP_ERROR_CODES.notConfigured),
      false,
    ],
    [
      new SuperappApiError('/x', null, SUPERAPP_ERROR_CODES.chainMismatch),
      false,
    ],
    [
      new SuperappApiError('/x', null, SUPERAPP_ERROR_CODES.invalidResponse),
      false,
    ],
    [new TypeError('boom'), false],
  ])('%s → %s', (error, expected) => {
    expect(isRetryableSuperappError(error)).toBe(expected);
  });
});

describe('getModules', () => {
  it('turns a body that is not JSON into a retryable error', async () => {
    vi.stubGlobal('fetch', respond('<html>gateway</html>'));
    const error = await getModules().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(SuperappApiError);
    expect(isRetryableSuperappError(error)).toBe(true);
    expect((error as Error).cause).toBeInstanceOf(SyntaxError);
  });

  it('rejects a body without a data list', async () => {
    vi.stubGlobal('fetch', respond('{"block":{}}'));
    expect(await codeOf(getModules())).toEqual([
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    ]);
  });

  it('keeps the problem code of an HTTP error', async () => {
    vi.stubGlobal('fetch', respond('{"code":"kapi_unavailable"}', 502));
    expect(await codeOf(getModules())).toEqual([502, 'kapi_unavailable']);
  });
});

describe('assertSuperappChain', () => {
  it('passes on the same chain', async () => {
    vi.stubGlobal('fetch', respond('{"chainId":560048}'));
    await expect(assertSuperappChain(560048)).resolves.toBeUndefined();
  });

  it('fails on another chain', async () => {
    vi.stubGlobal('fetch', respond('{"chainId":1}'));
    expect(await codeOf(assertSuperappChain(560048))).toEqual([
      null,
      SUPERAPP_ERROR_CODES.chainMismatch,
    ]);
  });

  it('skips the check, with a warning, when /v1/status is down', async () => {
    vi.stubGlobal('fetch', respond('{}', 502));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(assertSuperappChain(560048)).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
  });

  it('does not skip a client error of /v1/status', async () => {
    vi.stubGlobal('fetch', respond('{}', 404));
    expect(await codeOf(assertSuperappChain(560048))).toEqual([404, null]);
  });
});
