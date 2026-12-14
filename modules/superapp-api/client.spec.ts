import {
  assertSuperappChain,
  getModuleOperator,
  getModuleQueue,
  getModuleQueueOrNull,
  getModuleTvlHistory,
  getProtocolTvlHistory,
  getOperators,
  getOperatorsCsv,
  getProtocolStatistics,
  getProtocolStatisticsOrNull,
  isSuperappNotFound,
  keysPageQuery,
  lookupKey,
  SUPERAPP_NOT_FOUND_CODES,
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

describe('keysPageQuery', () => {
  it('is empty without parameters', () => {
    expect(keysPageQuery()).toBe('');
    expect(keysPageQuery({})).toBe('');
  });

  it('keeps only the set parameters, 0 included', () => {
    expect(keysPageQuery({ operatorIndex: 0 })).toBe('?operatorIndex=0');
    expect(
      keysPageQuery({ operatorIndex: 39, limit: 50, cursor: 'a_B-9' }),
    ).toBe('?operatorIndex=39&limit=50&cursor=a_B-9');
  });

  it('encodes the cursor', () => {
    expect(keysPageQuery({ cursor: 'a b&c' })).toBe('?cursor=a+b%26c');
  });
});

describe('lookupKey', () => {
  const PUBKEY = `0x${'ab'.repeat(48)}`;

  it('requests a valid pubkey', async () => {
    const fetch = respond(`{"pubkey":"${PUBKEY}","data":[]}`);
    vi.stubGlobal('fetch', fetch);
    await lookupKey(` ${PUBKEY} `);
    expect(fetch).toHaveBeenCalledWith(
      `https://superapp.test/v1/keys/${PUBKEY}`,
      expect.anything(),
    );
  });

  it('rejects a malformed pubkey without a request', async () => {
    const fetch = respond('{}');
    vi.stubGlobal('fetch', fetch);
    expect(await codeOf(lookupKey('0x1234'))).toEqual([400, 'invalid_pubkey']);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('tells "not found" from a failure', async () => {
    vi.stubGlobal('fetch', respond('{"code":"key_not_found"}', 404));
    const error = await lookupKey(PUBKEY).catch((e: unknown) => e);
    expect(isSuperappNotFound(error, SUPERAPP_NOT_FOUND_CODES.key)).toBe(true);
    expect(isSuperappNotFound(error, SUPERAPP_NOT_FOUND_CODES.operator)).toBe(
      false,
    );
  });
});

describe('getModuleOperator', () => {
  it('builds the path and surfaces operator_not_found', async () => {
    const fetch = respond('{"code":"operator_not_found"}', 404);
    vi.stubGlobal('fetch', fetch);
    const error = await getModuleOperator(4, 83).catch((e: unknown) => e);
    expect(fetch).toHaveBeenCalledWith(
      'https://superapp.test/v1/modules/4/operators/83',
      expect.anything(),
    );
    expect(isSuperappNotFound(error, SUPERAPP_NOT_FOUND_CODES.operator)).toBe(
      true,
    );
  });
});

describe('getProtocolStatistics', () => {
  const body = {
    bufferedEther: '1',
    depositableEther: '2',
    withdrawalQueue: '3',
    nextDepositModuleId: null,
    totalStake: '4',
    modules: [{ moduleId: 1, activeStake: '5' }],
    block: {},
  };

  it('accepts the documented shape', async () => {
    vi.stubGlobal('fetch', respond(JSON.stringify(body)));
    await expect(getProtocolStatistics()).resolves.toMatchObject(body);
  });

  it('accepts the TVL fields', async () => {
    const withTvl = {
      ...body,
      totalPooledEther: '6',
      totalModulesTvl: '5',
      oracleReport: { refSlot: 10, timestamp: 20 },
      modules: [{ moduleId: 1, activeStake: '5', tvl: '5' }],
    };
    vi.stubGlobal('fetch', respond(JSON.stringify(withTvl)));
    await expect(getProtocolStatistics()).resolves.toMatchObject(withTvl);
  });

  it('accepts a null module TVL and a null oracle report', async () => {
    const withNulls = {
      ...body,
      oracleReport: null,
      modules: [
        { moduleId: 1, activeStake: '5', tvl: null, bondCoverage: null },
      ],
    };
    vi.stubGlobal('fetch', respond(JSON.stringify(withNulls)));
    await expect(getProtocolStatistics()).resolves.toMatchObject(withNulls);
  });

  it.each([
    ['a number instead of a wei string', { totalStake: 4 }],
    ['a negative wei string', { bufferedEther: '-1' }],
    ['a bad module row', { modules: [{ moduleId: 1, activeStake: 5 }] }],
    ['no modules', { modules: undefined }],
    ['a string next module id', { nextDepositModuleId: '4' }],
    ['a number total pooled ether', { totalPooledEther: 6 }],
    ['an oracle report without a timestamp', { oracleReport: { refSlot: 1 } }],
    [
      'an oracle report with a zero timestamp',
      { oracleReport: { refSlot: 1, timestamp: 0 } },
    ],
    ['an oracle report as an array', { oracleReport: [1, 2] }],
    ['a number bond total', { totalBondCoverage: 1 }],
    [
      'a number module bond',
      { modules: [{ moduleId: 1, activeStake: '5', bondCoverage: 5 }] },
    ],
    [
      'a number module TVL',
      { modules: [{ moduleId: 1, activeStake: '5', tvl: 5 }] },
    ],
  ])('rejects %s', async (_, patch) => {
    vi.stubGlobal('fetch', respond(JSON.stringify({ ...body, ...patch })));
    expect(await codeOf(getProtocolStatistics())).toEqual([
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    ]);
  });

  it('is null, with a warning, when the route fails', async () => {
    vi.stubGlobal('fetch', respond('{"code":"chain_unavailable"}', 502));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(getProtocolStatisticsOrNull()).resolves.toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe('getModuleQueue', () => {
  const body = {
    moduleId: 4,
    nextOperator: { operatorIndex: '39', name: null },
    depositQueue: { keys: '2', eth: '64000000000000000000' },
    block: { number: 1, hash: '0x1', timestamp: 2 },
    sampledAt: '2026-12-10T16:22:20Z',
  };

  it('reads one module and accepts the documented shape', async () => {
    const fetch = respond(JSON.stringify(body));
    vi.stubGlobal('fetch', fetch);
    await expect(getModuleQueue(4)).resolves.toMatchObject(body);
    expect(fetch).toHaveBeenCalledWith(
      'https://superapp.test/v1/modules/4/queue',
      expect.anything(),
    );
  });

  it('accepts a module without a queue', async () => {
    const none = {
      ...body,
      moduleId: 1,
      nextOperator: null,
      depositQueue: null,
    };
    vi.stubGlobal('fetch', respond(JSON.stringify(none)));
    await expect(getModuleQueue(1)).resolves.toMatchObject(none);
  });

  it.each([
    ['a number key count', { depositQueue: { keys: 2, eth: '64' } }],
    ['a missing total', { depositQueue: { keys: '2' } }],
    [
      'a number operator index',
      { nextOperator: { operatorIndex: 39, name: null } },
    ],
    [
      'a number operator name',
      { nextOperator: { operatorIndex: '39', name: 1 } },
    ],
    ['another module', { moduleId: 6 }],
  ])('rejects %s', async (_, patch) => {
    vi.stubGlobal('fetch', respond(JSON.stringify({ ...body, ...patch })));
    await expect(codeOf(getModuleQueue(4))).resolves.toEqual([
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    ]);
  });

  it('retries a 503 twice, then is null with a warning', async () => {
    const fetch = respond('{"code":"queue_unavailable"}', 503);
    vi.stubGlobal('fetch', fetch);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(getModuleQueueOrNull(4, 0)).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(warn).toHaveBeenCalledOnce();
  });

  it('recovers when a retry succeeds', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('{"code":"x"}', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(body)));
    vi.stubGlobal('fetch', fetch);
    await expect(getModuleQueueOrNull(4, 0)).resolves.toMatchObject(body);
  });

  it('does not retry a contract error', async () => {
    const fetch = respond(JSON.stringify({ ...body, moduleId: 6 }));
    vi.stubGlobal('fetch', fetch);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(getModuleQueueOrNull(4, 0)).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledOnce();
  });
});

describe('TVL history', () => {
  const window = { from: 100, to: 200 };
  const body = {
    ...window,
    points: [{ timestamp: 150, tvl: '1000' }],
  };

  it('sends the window and accepts the documented shape', async () => {
    const fetch = respond(JSON.stringify(body));
    vi.stubGlobal('fetch', fetch);
    await expect(getProtocolTvlHistory(window)).resolves.toEqual(body);
    expect(fetch).toHaveBeenCalledWith(
      'https://superapp.test/v1/protocol/tvl/history?from=100&to=200',
      expect.anything(),
    );
  });

  it('reads one module', async () => {
    const fetch = respond(JSON.stringify({ ...body, points: [] }));
    vi.stubGlobal('fetch', fetch);
    await expect(getModuleTvlHistory(4, window)).resolves.toMatchObject({
      points: [],
    });
    expect(fetch).toHaveBeenCalledWith(
      'https://superapp.test/v1/modules/4/tvl/history?from=100&to=200',
      expect.anything(),
    );
  });

  it.each([
    ['no points', { points: undefined }],
    ['a number TVL', { points: [{ timestamp: 1, tvl: 5 }] }],
    ['a string timestamp', { points: [{ timestamp: '1', tvl: '5' }] }],
    ['a null point', { points: [null] }],
  ])('rejects %s', async (_, patch) => {
    vi.stubGlobal('fetch', respond(JSON.stringify({ ...body, ...patch })));
    await expect(codeOf(getProtocolTvlHistory(window))).resolves.toEqual([
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    ]);
  });

  it('surfaces 503 tvl_history_unavailable', async () => {
    vi.stubGlobal('fetch', respond('{"code":"tvl_history_unavailable"}', 503));
    await expect(codeOf(getProtocolTvlHistory(window))).resolves.toEqual([
      503,
      'tvl_history_unavailable',
    ]);
  });
});

describe('getOperators', () => {
  const row = {
    moduleId: 4,
    operatorIndex: '39',
    name: 'A',
    rewardAddress: '0x1',
    managerAddress: null,
    type: null,
    activeKeys: '0',
    activeStake: '0',
    depositableKeys: '0',
    depositableStake: '0',
    exitedKeys: '1',
    exitedStake: '32000000000000000000',
    strikes: null,
    issues: null,
  };
  const body = {
    data: [row],
    total: 1,
    page: 1,
    pages: 1,
    block: {},
    index: null,
  };

  it('sends the query and accepts the documented shape', async () => {
    const fetch = respond(JSON.stringify(body));
    vi.stubGlobal('fetch', fetch);
    const params = new URLSearchParams([
      ['moduleId', '4'],
      ['moduleId', '6'],
    ]);
    await expect(getOperators(params)).resolves.toMatchObject(body);
    expect(fetch.mock.calls[0][0]).toBe(
      'https://superapp.test/v1/operators?moduleId=4&moduleId=6',
    );
  });

  it.each([
    ['no total', { total: undefined }],
    ['a number stake', { data: [{ ...row, activeStake: 0 }] }],
    ['bad issues', { data: [{ ...row, issues: { total: 1 } }] }],
  ])('rejects %s', async (_, patch) => {
    vi.stubGlobal('fetch', respond(JSON.stringify({ ...body, ...patch })));
    expect(await codeOf(getOperators(new URLSearchParams()))).toEqual([
      null,
      SUPERAPP_ERROR_CODES.invalidResponse,
    ]);
  });
});

describe('getOperatorsCsv', () => {
  it('asks for the whole set as CSV, without pagination', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(new Response('moduleId,name\n4,A', { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    const blob = await getOperatorsCsv(
      new URLSearchParams({ page: '2', pageSize: '10', moduleId: '4' }),
    );
    expect(await blob.text()).toBe('moduleId,name\n4,A');
    expect(fetch.mock.calls[0][0]).toBe(
      'https://superapp.test/v1/operators?moduleId=4&format=csv',
    );
    expect(fetch.mock.calls[0][1].headers).toEqual({ Accept: 'text/csv' });
  });

  it('keeps the status of a too-large export', async () => {
    vi.stubGlobal('fetch', respond('{"code":"csv_too_large"}', 413));
    expect(await codeOf(getOperatorsCsv(new URLSearchParams()))).toEqual([
      413,
      'csv_too_large',
    ]);
  });
});
