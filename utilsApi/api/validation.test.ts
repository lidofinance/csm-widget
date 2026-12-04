import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import {
  encodeDeployData,
  encodeFunctionData,
  erc6492SignatureValidatorAbi,
  multicall3Abi,
  erc6492SignatureValidatorByteCode,
  zeroAddress,
} from 'viem';

import type { ValidationContext } from './types';
import {
  InvalidRequestError,
  SizeTooLargeError,
  UpstreamError,
} from './errors';
import {
  ethCallValidationFactory,
  ethGetLogsValidationFactory,
  maxSizeTransformFactory,
} from './validation';

const ALLOWED = '0xAbCdEf0000000000000000000000000000000001';
const chainId = 1;

const setup = (method: string) => {
  const inc = vi.fn();
  const validate = ethCallValidationFactory(
    { [chainId]: [ALLOWED.toLowerCase()] },
    method,
    { [chainId]: [ALLOWED.toLowerCase()] },
  );
  const run = (params: unknown[]) =>
    validate(
      { method, params },
      { chainId, rpcRequestBlocked: { inc } as any, requestRPC: vi.fn() },
    );
  return { run, inc };
};

const erc6492Data = encodeDeployData({
  abi: erc6492SignatureValidatorAbi,
  bytecode: erc6492SignatureValidatorByteCode,
  args: [zeroAddress, `0x${'11'.repeat(32)}`, '0x5678'],
});

describe.each(['eth_call', 'eth_estimateGas'])('%s validation', (method) => {
  it('passes allowlisted to', () => {
    const { run } = setup(method);
    expect(() => run([{ to: ALLOWED, data: '0x' }])).not.toThrow();
  });

  it('rejects non-allowlisted to', () => {
    const { run, inc } = setup(method);
    expect(() => run([{ to: zeroAddress, data: '0x' }])).toThrow(
      InvalidRequestError,
    );
    expect(() => run([{ to: zeroAddress, data: '0x' }])).toThrow(method);
    expect(inc).toHaveBeenCalled();
  });

  it('rejects missing to with arbitrary initcode', () => {
    const { run, inc } = setup(method);
    expect(() => run([{ data: '0x6080604052' }])).toThrow(InvalidRequestError);
    expect(inc).toHaveBeenCalled();
  });

  it('rejects null to with arbitrary initcode', () => {
    const { run } = setup(method);
    expect(() => run([{ to: null, data: '0x6080604052' }])).toThrow(
      InvalidRequestError,
    );
  });

  it('rejects missing to without data', () => {
    const { run } = setup(method);
    expect(() => run([{}])).toThrow(InvalidRequestError);
  });

  it('passes missing to with ERC-6492 validator deploy data', () => {
    const { run } = setup(method);
    expect(() => run([{ data: erc6492Data }])).not.toThrow();
    expect(() =>
      run([{ to: null, data: erc6492Data.toUpperCase().replace('0X', '0x') }]),
    ).not.toThrow();
  });

  it('rejects non-string to', () => {
    const { run } = setup(method);
    expect(() => run([{ to: 123, data: erc6492Data }])).toThrow(
      InvalidRequestError,
    );
    expect(() => run([{ to: [ALLOWED], data: '0x' }])).toThrow(
      InvalidRequestError,
    );
  });

  it('rejects malformed params', () => {
    const { run } = setup(method);
    expect(() => run([])).toThrow(InvalidRequestError);
    expect(() => run(['0x'])).toThrow(InvalidRequestError);
  });
});

describe('eth_call state override validation', () => {
  const slot = '0x' + '01'.repeat(32);

  it('rejects override address outside allowlist', () => {
    const { run, inc } = setup('eth_call');
    expect(() =>
      run([{ to: ALLOWED }, 'latest', { [zeroAddress]: { stateDiff: {} } }]),
    ).toThrow('State override address is not allowed for eth_call');
    expect(inc).toHaveBeenCalled();
  });

  it('passes allowlisted override address', () => {
    const { run } = setup('eth_call');
    expect(() =>
      run([
        { to: ALLOWED },
        'latest',
        { [ALLOWED.toLowerCase()]: { stateDiff: { [slot]: slot } } },
      ]),
    ).not.toThrow();
  });

  it('rejects non-string to', () => {
    const { run } = setup('eth_call');
    expect(() => run([{ to: 1 }])).toThrow('RPC method eth_call is invalid');
  });
});

describe('eth_getLogs validation', () => {
  const LOGS_ADDR = '0x' + '0a'.repeat(20);
  const rpcResult = (result: string) =>
    new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result }));

  const setupLogs = (opts: { allowed?: boolean; requestRPC?: any } = {}) => {
    const requestRPC: ValidationContext['requestRPC'] =
      opts.requestRPC ?? vi.fn(() => Promise.resolve(rpcResult('0x100')));
    const inc = vi.fn();
    const validate = ethGetLogsValidationFactory(
      opts.allowed === false ? undefined : { [chainId]: [LOGS_ADDR] },
      true,
      10,
      50,
    );
    const run = (filter: unknown) =>
      validate(
        { method: 'eth_getLogs', params: [filter] },
        { chainId, rpcRequestBlocked: { inc } as any, requestRPC },
      );
    return { run, requestRPC, inc };
  };

  it.each(['0X0', '0', ' 0x0', 'earliest', 'safe', 'finalized', undefined])(
    'rejects fromBlock %j',
    async (fromBlock) => {
      const { run } = setupLogs();
      await expect(run({ address: LOGS_ADDR, fromBlock })).rejects.toThrow(
        'RPC method eth_getLogs fromBlock is invalid',
      );
    },
  );

  it('rejects finalized fromBlock with latest toBlock', async () => {
    const { run } = setupLogs();
    await expect(
      run({ address: LOGS_ADDR, fromBlock: 'finalized', toBlock: 'latest' }),
    ).rejects.toThrow('fromBlock is invalid');
  });

  it('rejects invalid toBlock', async () => {
    const { run } = setupLogs();
    await expect(
      run({ address: LOGS_ADDR, fromBlock: '0x1', toBlock: 'earliest' }),
    ).rejects.toThrow('RPC method eth_getLogs toBlock is invalid');
  });

  it('rejects hex range over max and negative range', async () => {
    const { run } = setupLogs();
    await expect(
      run({ address: LOGS_ADDR, fromBlock: '0x0', toBlock: '0x20' }),
    ).rejects.toThrow('RPC method eth_getLogs range is invalid');
    await expect(
      run({ address: LOGS_ADDR, fromBlock: '0x20', toBlock: '0x0' }),
    ).rejects.toThrow('RPC method eth_getLogs range is invalid');
  });

  it('passes latest/latest without RPC', async () => {
    const { run, requestRPC } = setupLogs();
    await expect(
      run({ address: LOGS_ADDR, fromBlock: 'latest', toBlock: 'latest' }),
    ).resolves.toBeUndefined();
    expect(requestRPC).not.toHaveBeenCalled();
  });

  it('does not reject fromBlock above head with tag toBlock', async () => {
    const { run } = setupLogs();
    await expect(
      run({ address: LOGS_ADDR, fromBlock: '0x200' }),
    ).resolves.toBeUndefined();
  });

  it('rejects tag toBlock when head is too far from fromBlock', async () => {
    const { run } = setupLogs();
    await expect(run({ address: LOGS_ADDR, fromBlock: '0x1' })).rejects.toThrow(
      'RPC method eth_getLogs range is invalid',
    );
  });

  it('dedupes parallel cold-cache head lookups', async () => {
    const { run, requestRPC } = setupLogs();
    await Promise.all(
      Array.from({ length: 20 }, () =>
        run({ address: LOGS_ADDR, fromBlock: '0xf6' }),
      ),
    );
    expect(requestRPC).toHaveBeenCalledTimes(1);
  });

  it('does not cache a failed lookup', async () => {
    const requestRPC = vi
      .fn()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValue(rpcResult('0x100'));
    const { run } = setupLogs({ requestRPC });
    await expect(
      run({ address: LOGS_ADDR, fromBlock: '0xf6' }),
    ).rejects.toBeInstanceOf(UpstreamError);
    await expect(
      run({ address: LOGS_ADDR, fromBlock: '0xf6' }),
    ).resolves.toBeUndefined();
    expect(requestRPC).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['garbage result', () => rpcResult('garbage')],
    [
      'numeric result',
      () =>
        new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: 256 })),
    ],
    ['oversized body', () => new Response('x'.repeat(20_000))],
    ['non-ok status', () => new Response('{}', { status: 503 })],
  ])(
    'maps head lookup %s to upstream error and does not cache',
    async (_n, bad) => {
      const requestRPC = vi
        .fn()
        .mockResolvedValueOnce(bad())
        .mockResolvedValue(rpcResult('0x100'));
      const { run } = setupLogs({ requestRPC });
      await expect(
        run({ address: LOGS_ADDR, fromBlock: '0xf6' }),
      ).rejects.toBeInstanceOf(UpstreamError);
      await expect(
        run({ address: LOGS_ADDR, fromBlock: '0xf6' }),
      ).resolves.toBeUndefined();
      expect(requestRPC).toHaveBeenCalledTimes(2);
    },
  );

  it('rejects missing address', async () => {
    const { run } = setupLogs();
    await expect(run({ fromBlock: 'latest' })).rejects.toThrow(
      'RPC method eth_getLogs address is invalid',
    );
  });

  it('rejects foreign address without echoing it', async () => {
    const { run } = setupLogs();
    await expect(
      run({ address: zeroAddress, fromBlock: 'latest' }),
    ).rejects.toThrow(/^Address is not allowed for eth_getLogs$/);
  });

  it('rejects missing params', async () => {
    const { validate } = (() => {
      const validate = ethGetLogsValidationFactory(undefined, true, 10);
      return { validate };
    })();
    await expect(
      validate(
        { method: 'eth_getLogs' },
        {
          chainId,
          rpcRequestBlocked: { inc: vi.fn() } as any,
          requestRPC: vi.fn(),
        },
      ),
    ).rejects.toThrow('RPC method eth_getLogs is invalid');
  });
});

describe('maxSizeTransformFactory', () => {
  const collect = async (chunks: string[], max: number, onExceed = vi.fn()) => {
    const out: Buffer[] = [];
    await pipeline(
      Readable.from(chunks.map((c) => Buffer.from(c))),
      maxSizeTransformFactory(max, onExceed),
      async (source: AsyncIterable<Buffer>) => {
        for await (const chunk of source) out.push(chunk);
      },
    );
    return { out, onExceed };
  };

  it('passes data within the limit', async () => {
    const { out, onExceed } = await collect(['abc', 'de'], 5);
    expect(Buffer.concat(out).toString()).toBe('abcde');
    expect(onExceed).not.toHaveBeenCalled();
  });

  it('errors past the limit', async () => {
    const onExceed = vi.fn();
    await expect(collect(['abc', 'def'], 5, onExceed)).rejects.toBeInstanceOf(
      SizeTooLargeError,
    );
    expect(onExceed).toHaveBeenCalledTimes(1);
  });
});

describe('eth_call through Multicall3', () => {
  const MULTICALL3 = '0xcA11bde05977b3631167028862bE2a173976CA11';
  const aggregate3 = (targets: `0x${string}`[]) =>
    encodeFunctionData({
      abi: multicall3Abi,
      functionName: 'aggregate3',
      args: [
        targets.map((target) => ({
          target: target.toLowerCase() as `0x${string}`,
          allowFailure: true,
          callData: '0x12345678' as const,
        })),
      ],
    });

  const setupMulticall = (method = 'eth_call', maxMulticallCalls = 3) => {
    const inc = vi.fn();
    const validate = ethCallValidationFactory(
      { [chainId]: [ALLOWED.toLowerCase()] },
      method,
      {},
      { maxMulticallCalls },
    );
    const run = (data: string) =>
      validate(
        { method, params: [{ to: MULTICALL3, data }, 'latest'] },
        { chainId, rpcRequestBlocked: { inc } as any, requestRPC: vi.fn() },
      );
    return { run, inc };
  };

  it('passes aggregate3 of allow-listed targets', () => {
    const { run } = setupMulticall();
    expect(() => run(aggregate3([ALLOWED, ALLOWED]))).not.toThrow();
  });

  it('rejects an inner target outside the allowlist', () => {
    const { run, inc } = setupMulticall();
    expect(() => run(aggregate3([ALLOWED, zeroAddress]))).toThrow(
      InvalidRequestError,
    );
    expect(inc).toHaveBeenCalledWith({
      reason: 'multicall target not allowed',
    });
  });

  it('rejects nesting Multicall3 in itself', () => {
    const { run } = setupMulticall();
    expect(() => run(aggregate3([MULTICALL3]))).toThrow(InvalidRequestError);
  });

  it('rejects more inner calls than allowed, and none', () => {
    const { run } = setupMulticall('eth_call', 2);
    expect(() => run(aggregate3([ALLOWED, ALLOWED, ALLOWED]))).toThrow(
      InvalidRequestError,
    );
    expect(() => run(aggregate3([]))).toThrow(InvalidRequestError);
  });

  it('rejects other Multicall3 functions and garbage', () => {
    const { run } = setupMulticall();
    const blockTimestamp = encodeFunctionData({
      abi: multicall3Abi,
      functionName: 'getCurrentBlockTimestamp',
    });
    expect(() => run(blockTimestamp)).toThrow(InvalidRequestError);
    expect(() => run('0xdeadbeef')).toThrow(InvalidRequestError);
  });

  it('counts inner calls, and a plain call as one', () => {
    const { run } = setupMulticall();
    expect(run(aggregate3([ALLOWED, ALLOWED]))).toBe(2);
    const { run: plain } = setup('eth_call');
    expect(plain([{ to: ALLOWED, data: '0x' }])).toBe(1);
  });

  it('rejects data that is not a string or is oversized', () => {
    const { run } = setupMulticall();
    expect(() => run(123 as unknown as string)).toThrow(InvalidRequestError);
    const huge = aggregate3([ALLOWED]) + '00'.repeat(70_000);
    expect(() => run(huge)).toThrow(InvalidRequestError);
  });

  it('rejects an uppercase selector', () => {
    const { run } = setupMulticall();
    const data = aggregate3([ALLOWED]);
    expect(() =>
      run(`0x${data.slice(2, 10).toUpperCase()}${data.slice(10)}`),
    ).toThrow(InvalidRequestError);
  });

  it('refuses Multicall3 when not enabled, and for eth_estimateGas', () => {
    const off = ethCallValidationFactory(
      { [chainId]: [ALLOWED.toLowerCase()] },
      'eth_call',
    );
    expect(() =>
      off(
        {
          method: 'eth_call',
          params: [{ to: MULTICALL3, data: aggregate3([ALLOWED]) }],
        },
        {
          chainId,
          rpcRequestBlocked: { inc: vi.fn() } as any,
          requestRPC: vi.fn(),
        },
      ),
    ).toThrow(InvalidRequestError);
    const { run } = setupMulticall('eth_estimateGas');
    expect(() => run(aggregate3([ALLOWED]))).toThrow(InvalidRequestError);
  });
});
