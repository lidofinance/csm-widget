// eslint-disable-next-line import/no-extraneous-dependencies
import { SignClient } from '@walletconnect/sign-client';
// eslint-disable-next-line import/no-extraneous-dependencies
import { buildApprovedNamespaces, getSdkError } from '@walletconnect/utils';
// eslint-disable-next-line import/no-extraneous-dependencies
import type { SignClientTypes } from '@walletconnect/types';
import {
  createPublicClient,
  createWalletClient,
  defineChain,
  http,
  isAddress,
  isHex,
  type Hex,
} from 'viem';
import { mnemonicToAccount, type HDAccount } from 'viem/accounts';

// A WalletConnect wallet that lives in the panel process: paste the widget's
// URI, approve its requests here. It signs with a preset's mnemonic and sends
// transactions to the fork. Reloading the widget page doesn't touch it, so a
// reload goes through a real WalletConnect reconnect

const METHODS = [
  'eth_sendTransaction',
  'personal_sign',
  'eth_signTypedData_v4',
  'wallet_watchAsset',
  'wallet_getCapabilities',
  'wallet_switchEthereumChain',
];
const EVENTS = ['accountsChanged', 'chainChanged'];
// the widget asks for both networks, the session has to cover them
const CHAIN_IDS = [1, 560048];
// asked of the user; everything else is answered at once
const MANUAL = ['eth_sendTransaction', 'personal_sign', 'eth_signTypedData_v4'];
const PROPOSAL_TIMEOUT = 30_000;

type Proposal = SignClientTypes.EventArguments['session_proposal'];

type Request = {
  id: number;
  topic: string;
  chainId: string;
  method: string;
  params: unknown[];
  at: number;
};

type Wallet = {
  account: HDAccount;
  label: string;
  chainId: number;
  rpcUrl: string;
};

let client: Awaited<ReturnType<typeof SignClient.init>> | null = null;
let wallet: Wallet | null = null;
const pending: Request[] = [];
const events: { at: number; text: string; error?: boolean }[] = [];

const note = (text: string, error = false) => {
  events.unshift({ at: Date.now(), text, error });
  events.length = Math.min(events.length, 100);
};

const getClient = async () => {
  if (client) return client;
  const projectId = process.env.WC_PROJECT_ID;
  if (!projectId) throw new Error('WC_PROJECT_ID is not set in .env.local');
  client = await SignClient.init({
    projectId,
    metadata: {
      name: 'QA panel wallet',
      description: 'Local WalletConnect wallet of the QA panel',
      url: 'http://localhost',
      icons: [],
    },
    storageOptions: { database: '.qa-panel.wc.db' },
  });
  // the signer is in memory only: sessions left from the last run can't sign
  for (const session of client.session.getAll()) {
    await client
      .disconnect({
        topic: session.topic,
        reason: getSdkError('USER_DISCONNECTED'),
      })
      .catch(() =>
        client?.session.delete(session.topic, getSdkError('USER_DISCONNECTED')),
      );
  }
  client.on('session_request', ({ id, topic, params }) => {
    const request: Request = {
      id,
      topic,
      chainId: params.chainId,
      method: params.request.method,
      params: (params.request.params ?? []) as unknown[],
      at: Date.now(),
    };
    note(`← ${request.method}`);
    if (MANUAL.includes(request.method)) pending.push(request);
    else void answerAtOnce(request);
  });
  client.on('session_delete', () => {
    note('the widget closed the session');
    pending.length = 0;
  });
  return client;
};

const respond = async (
  request: Request,
  outcome: { result: unknown } | { error: { code: number; message: string } },
) => {
  await (
    await getClient()
  ).respond({
    topic: request.topic,
    response: { id: request.id, jsonrpc: '2.0', ...outcome },
  });
};

const answerAtOnce = async (request: Request) => {
  switch (request.method) {
    case 'wallet_getCapabilities':
      return respond(request, { result: {} });
    case 'wallet_watchAsset':
      return respond(request, { result: true });
    case 'wallet_switchEthereumChain': {
      const [{ chainId }] = request.params as [{ chainId: Hex }];
      if (Number(chainId) !== wallet?.chainId) {
        note(`switch to chain ${Number(chainId)} refused`, true);
        return respond(request, {
          error: { code: 4902, message: `Only chain ${wallet?.chainId}` },
        });
      }
      return respond(request, { result: null });
    }
    default:
      note(`${request.method} is not supported`, true);
      return respond(request, {
        error: { code: 4200, message: `${request.method} is not supported` },
      });
  }
};

const clients = ({ account, chainId, rpcUrl }: Wallet) => {
  const chain = defineChain({
    id: chainId,
    name: `chain ${chainId}`,
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: { default: { http: [rpcUrl] } },
  });
  return {
    publicClient: createPublicClient({ chain, transport: http(rpcUrl) }),
    walletClient: createWalletClient({
      account,
      chain,
      transport: http(rpcUrl),
    }),
  };
};

const execute = async (request: Request) => {
  if (!wallet) throw new Error('No wallet');
  const { publicClient, walletClient } = clients(wallet);
  const { account } = wallet;

  if (request.method === 'personal_sign') {
    const message = String(
      request.params.find((value) => !isAddress(String(value))) ?? '',
    );
    return walletClient.signMessage({
      account,
      message: isHex(message) ? { raw: message } : message,
    });
  }

  if (request.method === 'eth_signTypedData_v4') {
    const raw = request.params[1];
    const typed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const { types, primaryType, domain, message } = typed;
    const { EIP712Domain: _, ...rest } = types;
    return walletClient.signTypedData({
      account,
      domain: { ...domain, chainId: domain.chainId && Number(domain.chainId) },
      types: rest,
      primaryType,
      message,
    });
  }

  if (request.method === 'eth_sendTransaction') {
    const [tx] = request.params as [
      { to?: Hex; data?: Hex; value?: Hex; gas?: Hex },
    ];
    const value = tx.value ? BigInt(tx.value) : undefined;
    const gas = tx.gas
      ? BigInt(tx.gas)
      : await publicClient.estimateGas({
          account,
          to: tx.to,
          data: tx.data,
          value,
        });
    const hash = await walletClient.sendTransaction({
      to: tx.to,
      data: tx.data,
      value,
      gas,
    });
    note(`tx ${hash}`);
    return hash;
  }

  throw new Error(`${request.method} is not supported`);
};

export const wcConnect = async (options: {
  uri: string;
  secretPhrase: string;
  label: string;
  chainId: number;
  rpcUrl: string;
}) => {
  if (!options.uri.startsWith('wc:')) {
    throw new Error('Not a WalletConnect URI: it starts with wc:');
  }
  const signClient = await getClient();
  await wcDisconnect();

  wallet = {
    account: mnemonicToAccount(options.secretPhrase.trim()),
    label: options.label,
    chainId: options.chainId,
    rpcUrl: options.rpcUrl,
  };
  const { address } = wallet.account;

  const proposal = await new Promise<Proposal>((resolve, reject) => {
    const timer = setTimeout(() => {
      signClient.off('session_proposal', onProposal);
      reject(new Error('No session proposal: copy a fresh URI'));
    }, PROPOSAL_TIMEOUT);
    const onProposal = (event: Proposal) => {
      clearTimeout(timer);
      resolve(event);
    };
    signClient.once('session_proposal', onProposal);
    signClient.core.pairing.pair({ uri: options.uri }).catch((error) => {
      clearTimeout(timer);
      signClient.off('session_proposal', onProposal);
      reject(error);
    });
  });

  // the active chain goes first: wallets treat the first account as current
  const chainIds = [
    options.chainId,
    ...CHAIN_IDS.filter((id) => id !== options.chainId),
  ];
  const namespaces = buildApprovedNamespaces({
    proposal: proposal.params,
    supportedNamespaces: {
      eip155: {
        chains: chainIds.map((id) => `eip155:${id}`),
        methods: METHODS,
        events: EVENTS,
        accounts: chainIds.map((id) => `eip155:${id}:${address}`),
      },
    },
  });
  const { acknowledged } = await signClient.approve({
    id: proposal.id,
    namespaces,
  });
  await acknowledged();
  note(`connected ${address} (${options.label})`);
  return wcState();
};

export const wcRespond = async (id: number, approve: boolean) => {
  const index = pending.findIndex((request) => request.id === id);
  if (index < 0) throw new Error(`No pending request ${id}`);
  const [request] = pending.splice(index, 1);
  if (!approve) {
    note(`✕ ${request.method} rejected`);
    await respond(request, {
      error: { code: 4001, message: 'User rejected the request' },
    });
    return wcState();
  }
  try {
    const result = await execute(request);
    note(`✓ ${request.method}`);
    await respond(request, { result });
  } catch (error) {
    const message = (error as Error).message.split('\n')[0];
    note(`✕ ${request.method}: ${message}`, true);
    await respond(request, { error: { code: -32000, message } });
  }
  return wcState();
};

export const wcDisconnect = async () => {
  if (!client) return wcState();
  for (const session of client.session.getAll()) {
    await client
      .disconnect({
        topic: session.topic,
        reason: getSdkError('USER_DISCONNECTED'),
      })
      .catch(() =>
        client?.session.delete(session.topic, getSdkError('USER_DISCONNECTED')),
      );
    note('disconnected');
  }
  pending.length = 0;
  return wcState();
};

const describe = (request: Request) => {
  if (request.method === 'personal_sign') {
    const message = String(
      request.params.find((value) => !isAddress(String(value))) ?? '',
    );
    if (!isHex(message)) return message;
    try {
      return Buffer.from(message.slice(2), 'hex').toString('utf8');
    } catch {
      return message;
    }
  }
  if (request.method === 'eth_signTypedData_v4') {
    const raw = request.params[1];
    const typed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return `${typed.primaryType} @ ${typed.domain?.name ?? '?'}\n${JSON.stringify(typed.message, null, 2)}`;
  }
  if (request.method === 'eth_sendTransaction') {
    const [tx] = request.params as [Record<string, string>];
    const value = tx.value ? BigInt(tx.value) : 0n;
    return `to ${tx.to}\nvalue ${value} wei\ndata ${tx.data?.slice(0, 10) ?? '0x'}… (${((tx.data?.length ?? 2) - 2) / 2} bytes)`;
  }
  return JSON.stringify(request.params);
};

export const wcState = () => {
  const session = client?.session.getAll()[0];
  return {
    connected: !!session && !!wallet,
    address: wallet?.account.address ?? null,
    label: wallet?.label ?? null,
    chainId: wallet?.chainId ?? null,
    peer: session
      ? {
          name: session.peer.metadata.name,
          url: session.peer.metadata.url,
        }
      : null,
    pending: pending.map((request) => ({
      id: request.id,
      method: request.method,
      chainId: request.chainId,
      at: request.at,
      summary: describe(request),
    })),
    events,
  };
};
