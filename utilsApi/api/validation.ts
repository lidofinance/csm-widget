import { Transform } from 'node:stream';

import { Cache } from 'memory-cache';
import {
  decodeFunctionData,
  erc6492SignatureValidatorByteCode,
  multicall3Abi,
} from 'viem';

import {
  ClientError,
  InvalidRequestError,
  SizeTooLargeError,
  UpstreamError,
  UnsupportedChainIdError,
  UnsupportedHTTPMethodError,
} from './errors';

import type { NextApiRequest } from 'next';
import { readJsonCapped } from './read-json-capped';
import { redactUrls } from './request-rpc';
import { RpcRequest, ValidationContext } from './types';

// validation factories

const zeroBN = BigInt(0);

const HEX_BLOCK_RE = /^0x[0-9a-fA-F]{1,16}$/;
const TO_BLOCK_TAGS = new Set(['latest', 'safe', 'finalized', 'pending']);

export const baseRequestValidationFactory = (
  defaultChain: number | string,
  providers: Record<string, unknown>,
  maxBatchSize?: number,
) => {
  return (req: NextApiRequest) => {
    if (req.method !== 'POST') {
      // We don't care about tracking blocked requests here
      throw new UnsupportedHTTPMethodError();
    }

    const chainId = Number(req.query.chainId || defaultChain);

    // Allow only chainId of specified chains
    if (providers[chainId] == null) {
      // We don't care about tracking blocked requests here
      throw new UnsupportedChainIdError();
    }

    const isBatch = Array.isArray(req.body);
    const requests: unknown[] = isBatch ? req.body : [req.body];

    if (typeof maxBatchSize === 'number' && requests.length > maxBatchSize) {
      throw new InvalidRequestError(`Too many batched requests`);
    }
    return { chainId, requests, isBatch };
  };
};

export const rpcMethodsValidationFactory = (allowedMethods?: string[]) => {
  const methodsMap = new Set(allowedMethods ?? []);

  return (request: RpcRequest, context: ValidationContext) => {
    const method = request.method;
    if (typeof method !== 'string') {
      throw new InvalidRequestError(`RPC method isn't string`);
    }
    if (allowedMethods && !methodsMap.has(request.method)) {
      context.rpcRequestBlocked.inc({ reason: 'method not allowed' });
      throw new InvalidRequestError(`RPC method ${method} not allowed`);
    }
  };
};

const ERC6492_VALIDATOR_BYTECODE =
  erc6492SignatureValidatorByteCode.toLowerCase();

// To-less calls are allowed only for viem's deployless ERC-6492 signature verification
const isErc6492DeploylessCall = (data: unknown) =>
  typeof data === 'string' &&
  data.toLowerCase().startsWith(ERC6492_VALIDATOR_BYTECODE);

const reject = (
  rpcRequestBlocked: ValidationContext['rpcRequestBlocked'],
  reason: string,
  message: string,
): never => {
  rpcRequestBlocked.inc({ reason });
  throw new InvalidRequestError(message);
};

// 64 KiB of calldata; the app sends 4 KiB per aggregate3 (MULTICALL_MAX_CALLDATA)
const MAX_MULTICALL_DATA_LENGTH = 2 + 2 * 65_536;

/** Multicall3: the same address on every chain the app supports */
export const MULTICALL3_ADDRESS = '0xca11bde05977b3631167028862be2a173976ca11';

type MulticallOptions = {
  /** Most inner calls one `aggregate3` may carry; Multicall3 is refused when unset */
  maxMulticallCalls?: number;
};

export const ethCallValidationFactory = (
  allowedAddress: Record<number, string[]>,
  method = 'eth_call',
  allowedOverrideAddress: Record<number, string[]> = {},
  { maxMulticallCalls }: MulticallOptions = {},
) => {
  const allowedCallAddressMap = createAllowedAddressMap(allowedAddress);
  const allowedOverrideMap = createAllowedAddressMap(allowedOverrideAddress);

  // Multicall3 can call any contract, so it passes only as `aggregate3` whose
  // every inner target is itself allow-listed: the proxy must not become an
  // open RPC through it. Reads only — `eth_call`, never `eth_estimateGas`.
  const validateMulticall = (
    data: unknown,
    {
      chainId,
      rpcRequestBlocked,
    }: Pick<ValidationContext, 'chainId' | 'rpcRequestBlocked'>,
  ) => {
    if (method !== 'eth_call' || !maxMulticallCalls) {
      reject(
        rpcRequestBlocked,
        `multicall not allowed for ${method}`,
        `Address ${MULTICALL3_ADDRESS} is not allowed for ${method}`,
      );
    }
    if (typeof data !== 'string' || data.length > MAX_MULTICALL_DATA_LENGTH) {
      reject(
        rpcRequestBlocked,
        'multicall invalid data',
        `Only aggregate3 is allowed on ${MULTICALL3_ADDRESS}`,
      );
    }
    let calls: readonly { target: string }[];
    try {
      const decoded = decodeFunctionData({
        abi: multicall3Abi,
        data: data as `0x${string}`,
      });
      if (decoded.functionName !== 'aggregate3') {
        throw new Error(`unexpected ${decoded.functionName}`);
      }
      calls = decoded.args[0];
    } catch {
      return reject(
        rpcRequestBlocked,
        'multicall invalid data',
        `Only aggregate3 is allowed on ${MULTICALL3_ADDRESS}`,
      );
    }
    if (calls.length === 0 || calls.length > (maxMulticallCalls ?? 0)) {
      reject(
        rpcRequestBlocked,
        'multicall too many calls',
        `Multicall must carry 1..${maxMulticallCalls} calls`,
      );
    }
    const allowed = allowedCallAddressMap[chainId];
    for (const { target } of calls) {
      const address = target.toLowerCase();
      if (address === MULTICALL3_ADDRESS || !allowed?.has(address)) {
        reject(
          rpcRequestBlocked,
          'multicall target not allowed',
          `Address ${target} is not allowed in multicall`,
        );
      }
    }
    return calls.length;
  };

  /** Returns how many contract calls the request makes: inner calls for Multicall3, else 1 */
  return (
    request: RpcRequest,
    { chainId, rpcRequestBlocked }: ValidationContext,
  ): number => {
    const { params } = request;
    if (!Array.isArray(params) || !params[0] || typeof params[0] !== 'object') {
      throw new InvalidRequestError(`RPC method ${method} is invalid`);
    }
    const { to, data } = params[0] as { to?: unknown; data?: unknown };

    const stateOverride = params[2];
    if (stateOverride != null) {
      const allowed = allowedOverrideMap[chainId];
      const addresses =
        typeof stateOverride === 'object' ? Object.keys(stateOverride) : [];
      if (!addresses.every((a) => allowed?.has(a.toLowerCase()))) {
        rpcRequestBlocked.inc({
          reason: `state override address not allowed for ${method}`,
        });
        throw new InvalidRequestError(
          `State override address is not allowed for ${method}`,
        );
      }
    }

    if (typeof to === 'string' && to.toLowerCase() === MULTICALL3_ADDRESS) {
      return validateMulticall(data, { chainId, rpcRequestBlocked });
    } else if (typeof to === 'string') {
      if (!allowedCallAddressMap[chainId]?.has(to.toLowerCase())) {
        rpcRequestBlocked.inc({ reason: `address not allowed for ${method}` });
        throw new InvalidRequestError(
          `Address ${to} is not allowed for ${method}`,
        );
      }
    } else if (to == null) {
      if (!isErc6492DeploylessCall(data)) {
        rpcRequestBlocked.inc({ reason: `${method} without address` });
        throw new InvalidRequestError(
          `Calls without address are not allowed for ${method}`,
        );
      }
    } else {
      rpcRequestBlocked.inc({ reason: `${method} invalid address` });
      throw new InvalidRequestError(`RPC method ${method} is invalid`);
    }
    return 1;
  };
};

export const ethGetLogsValidationFactory = (
  allowedAddress: Record<number, string[]> | undefined,
  blockEmptyAddressGetLogs: boolean | undefined,
  maxBlockRange: number | undefined,
  currentBlockTTL = 60_000,
) => {
  const allowedAddressMap = createAllowedAddressMap(allowedAddress ?? {});

  const maxBlockRangeBN = maxBlockRange ? BigInt(maxBlockRange) : zeroBN;

  const currentBlock = new Cache<number, bigint>();
  const inflightHead = new Map<number, Promise<bigint>>();

  const getHead = async (
    chainId: number,
    requestRPC: ValidationContext['requestRPC'],
  ) => {
    const cached = currentBlock.get(chainId);
    if (cached != null) return cached;

    let pending = inflightHead.get(chainId);
    if (!pending) {
      pending = requestRPC(chainId, {
        id: 1,
        jsonrpc: '2.0',
        method: 'eth_blockNumber',
      })
        .then(async (res) => {
          if (!res.ok) {
            void res.body?.cancel().catch(() => undefined);
            throw new Error('eth_blockNumber failed');
          }
          const json = (await readJsonCapped(res)) as { result?: unknown };
          if (
            typeof json?.result !== 'string' ||
            !HEX_BLOCK_RE.test(json.result)
          ) {
            throw new Error('eth_blockNumber result is invalid');
          }
          const head = BigInt(json.result);
          currentBlock.put(chainId, head, currentBlockTTL);
          return head;
        })
        .catch((error) => {
          console.warn(
            `[rpcFactory] head lookup failed: ${redactUrls(String(error)).slice(0, 200)}`,
          );
          throw new UpstreamError('eth_blockNumber lookup failed');
        })
        .finally(() => inflightHead.delete(chainId));
      inflightHead.set(chainId, pending);
    }
    return pending;
  };

  return async (
    request: RpcRequest,
    { chainId, rpcRequestBlocked, requestRPC }: ValidationContext,
  ) => {
    try {
      const params = request.params?.[0];
      if (typeof params !== 'object' || params === null) {
        throw new InvalidRequestError(`RPC method eth_getLogs is invalid`);
      }
      const filter = params as Record<string, any>;

      if (blockEmptyAddressGetLogs || allowedAddress) {
        // address validation
        const address: string | string[] = filter.address;

        if (blockEmptyAddressGetLogs && !address)
          throw new InvalidRequestError(
            `RPC method eth_getLogs address is invalid`,
          );

        const addresses = Array.isArray(address) ? address : [address];

        if (blockEmptyAddressGetLogs && addresses.length === 0) {
          throw new InvalidRequestError(
            `RPC method eth_getLogs address is invalid`,
          );
        }
        if (
          allowedAddress &&
          addresses.some(
            (eventAddress) =>
              // needs this check before toLowerCase
              typeof eventAddress !== 'string' ||
              !allowedAddressMap[chainId]?.has(eventAddress.toLowerCase()),
          )
        ) {
          rpcRequestBlocked.inc({
            reason: 'address not allowed for eth_getLogs',
          });
          throw new InvalidRequestError(
            `Address is not allowed for eth_getLogs`,
          );
        }
      }

      // block range validation
      if (maxBlockRange) {
        const fromBlock: unknown = filter.fromBlock;
        const toBlock: unknown = filter.toBlock ?? 'latest';

        if (
          typeof fromBlock !== 'string' ||
          !(HEX_BLOCK_RE.test(fromBlock) || fromBlock === 'latest')
        ) {
          throw new InvalidRequestError(
            `RPC method eth_getLogs fromBlock is invalid`,
          );
        }
        if (
          typeof toBlock !== 'string' ||
          !(HEX_BLOCK_RE.test(toBlock) || TO_BLOCK_TAGS.has(toBlock))
        ) {
          throw new InvalidRequestError(
            `RPC method eth_getLogs toBlock is invalid`,
          );
        }

        if (fromBlock !== 'latest') {
          const from = BigInt(fromBlock);
          const toIsHex = HEX_BLOCK_RE.test(toBlock);
          const to = toIsHex
            ? BigInt(toBlock)
            : await getHead(chainId, requestRPC);
          const range = to - from;

          if ((toIsHex && range < zeroBN) || range > maxBlockRangeBN) {
            rpcRequestBlocked.inc({
              reason: 'eth_getLogs range is invalid',
            });
            throw new InvalidRequestError(
              `RPC method eth_getLogs range is invalid`,
            );
          }
        }
      }
    } catch (error) {
      if (error instanceof ClientError || error instanceof UpstreamError) {
        throw error;
      }
      throw new InvalidRequestError(`RPC method eth_getLogs is invalid`);
    }
  };
};

export const maxSizeTransformFactory = (
  MAX_SIZE: number,
  onExceed: () => void,
) => {
  let bytesWritten = 0;
  return new Transform({
    transform(chunk, _encoding, callback) {
      bytesWritten += chunk.length;
      if (bytesWritten > MAX_SIZE) {
        onExceed();
        return callback(
          new SizeTooLargeError(
            `Stream size exceeds the maximum limit of ${MAX_SIZE} bytes`,
          ),
        );
      }
      return callback(null, chunk);
    },
  });
};

export const streamMaxSizeValidationFactory =
  (MAX_SIZE: number) => (context: ValidationContext) =>
    maxSizeTransformFactory(MAX_SIZE, () =>
      context.rpcRequestBlocked.inc({ reason: 'response too large' }),
    );

// utils

export const shouldValidateRpcMethod = (
  method: string,
  allowedRPCMethods?: string[],
) => !allowedRPCMethods || allowedRPCMethods.includes(method);

const createAllowedAddressMap = (allowedAddress: Record<number, string[]>) => {
  return Object.entries(allowedAddress).reduce(
    (acc, [chainId, addresses]) => {
      acc[chainId] = new Set(addresses.map((a) => a.toLowerCase()));
      return acc;
    },
    {} as Record<string, Set<string>>,
  );
};
