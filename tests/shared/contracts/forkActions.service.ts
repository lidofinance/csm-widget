import { test } from '@playwright/test';
import {
  createWalletClient,
  formatEther,
  http,
  isAddressEqual,
  publicActions,
  toHex,
  type Address,
} from 'viem';
import { AccountingAbi, BaseModuleAbi } from '@lidofinance/lido-csm-sdk/abi';
import {
  addBond,
  addKeys,
  claimGateCurve,
  confirmManager,
  confirmReward,
  createCuratedOperator,
  createOperatorGroup,
  createPermissionlessOperator,
  depositKeys,
  enableTopUpAllocation,
  fundTokens,
  grantRole,
  proposeManager,
  proposeReward,
  reportPenalty,
  removeKeys,
  reportRewards,
  revert,
  setGateAddrs,
  setRewardsClaimer,
  setShareLimit,
  settlePenalty,
  snapshot,
} from './commands/index.ts';
import {
  addresses as addressesFor,
  type Addresses,
  type ChainName,
  type Hex,
  type ModuleName,
} from './constants.ts';

const commands = {
  addBond,
  addKeys,
  claimGateCurve,
  confirmManager,
  confirmReward,
  createCuratedOperator,
  createOperatorGroup,
  createPermissionlessOperator,
  depositKeys,
  enableTopUpAllocation,
  fundTokens,
  grantRole,
  proposeManager,
  proposeReward,
  reportPenalty,
  removeKeys,
  reportRewards,
  revert,
  setGateAddrs,
  setRewardsClaimer,
  setShareLimit,
  settlePenalty,
  snapshot,
};

type Commands = typeof commands;

export const COMMANDS = Object.keys(commands) as (keyof Commands)[];

export type StepFn = <T>(title: string, body: () => Promise<T>) => Promise<T>;

export type ForkActionsOptions = {
  rpcUrl: string;
  chain: ChainName;
  module: ModuleName;
  step?: StepFn;
};

const RPC_TIMEOUT_MS = 300_000;

export const assertForkAlive = async (rpcUrl: string): Promise<void> => {
  await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"jsonrpc":"2.0","id":1,"method":"eth_chainId"}',
    signal: AbortSignal.timeout(5_000),
  }).catch(() => {
    throw new Error(
      `No fork at ${rpcUrl}. Start it with:\n` +
        '  docker compose --env-file fork.env --profile hoodi up -d --wait',
    );
  });
};

const createForkClient = (rpcUrl: string) =>
  createWalletClient({
    transport: http(rpcUrl, { timeout: RPC_TIMEOUT_MS }),
  }).extend(publicActions);

export interface ForkActionsService extends Commands {}

export class ForkActionsService {
  readonly rpcUrl: string;
  readonly client: ReturnType<typeof createForkClient>;
  readonly addresses: Addresses;
  readonly chain: ChainName;
  readonly module: ModuleName;
  readonly step: StepFn;

  constructor({ rpcUrl, chain, module, step }: ForkActionsOptions) {
    const addresses = addressesFor(chain, module);
    if (!addresses) {
      throw new Error(`No addresses for module "${module}" on ${chain}`);
    }

    this.addresses = addresses;
    this.rpcUrl = rpcUrl;
    this.chain = chain;
    this.module = module;
    this.step = step ?? test.step;
    this.client = createForkClient(rpcUrl);

    for (const [name, command] of Object.entries(commands)) {
      Object.assign(this, { [name]: command.bind(this) });
    }
  }

  /** Same fork, another module: e.g. CSM_02 operators from a CSM test */
  forModule(module: ModuleName): ForkActionsService {
    return new ForkActionsService({
      rpcUrl: this.rpcUrl,
      chain: this.chain,
      module,
      step: this.step,
    });
  }

  /** First `count` operators where `address` has no role, optionally on `curveId` only */
  async pickOperators(
    count: number,
    address: Hex,
    curveId?: bigint,
  ): Promise<number[]> {
    return this.step(`Pick ${count} ${this.module} operator(s)`, async () => {
      const { module, accounting } = this.addresses;
      const total = await this.client.readContract({
        address: module,
        abi: BaseModuleAbi,
        functionName: 'getNodeOperatorsCount',
      });
      const picked: number[] = [];
      for (let id = 0n; id < total && picked.length < count; id++) {
        const onCurve =
          curveId === undefined ||
          (await this.client.readContract({
            address: accounting,
            abi: AccountingAbi,
            functionName: 'getBondCurveId',
            args: [id],
          })) === curveId;
        const { managerAddress, rewardAddress } =
          await this.client.readContract({
            address: module,
            abi: BaseModuleAbi,
            functionName: 'getNodeOperatorManagementProperties',
            args: [id],
          });
        if (
          onCurve &&
          !isAddressEqual(managerAddress, address) &&
          !isAddressEqual(rewardAddress, address)
        ) {
          picked.push(Number(id));
        }
      }
      if (picked.length < count) {
        throw new Error(`Only ${picked.length} of ${count} operators found`);
      }
      return picked;
    });
  }

  /** Moves a default-curve operator to ICS/IDVTC with its owner's proof */
  async setOperatorCurve(selector: 'ics' | 'idvtc', noId: number) {
    const owner = await this.client.readContract({
      address: this.addresses.module,
      abi: BaseModuleAbi,
      functionName: 'getNodeOperatorOwner',
      args: [BigInt(noId)],
    });
    await this.setGateAddrs(selector, owner);
    await this.claimGateCurve(selector, noId, owner);
  }

  async manager(noId: number): Promise<Hex> {
    return this.step(`Resolve manager of NO #${noId}`, async () => {
      const { managerAddress } = await this.client.readContract({
        address: this.addresses.module,
        abi: BaseModuleAbi,
        functionName: 'getNodeOperatorManagementProperties',
        args: [BigInt(noId)],
      });
      return managerAddress;
    });
  }

  async rewardAddress(noId: number): Promise<Hex> {
    return this.step(`Resolve reward address of NO #${noId}`, async () => {
      const { rewardAddress } = await this.client.readContract({
        address: this.addresses.module,
        abi: BaseModuleAbi,
        functionName: 'getNodeOperatorManagementProperties',
        args: [BigInt(noId)],
      });
      return rewardAddress;
    });
  }

  async getProposedRewardAddress(noId: number): Promise<Hex> {
    return this.step(
      `Resolve proposed reward address of NO #${noId}`,
      async () => {
        const { proposedRewardAddress } = await this.client.readContract({
          address: this.addresses.module,
          abi: BaseModuleAbi,
          functionName: 'getNodeOperator',
          args: [BigInt(noId)],
        });
        return proposedRewardAddress;
      },
    );
  }

  async roleMember(
    role:
      | 'REPORT_GENERAL_DELAYED_PENALTY_ROLE'
      | 'SETTLE_GENERAL_DELAYED_PENALTY_ROLE'
      | 'DEFAULT_ADMIN_ROLE',
    index = 0n,
  ): Promise<Hex> {
    return this.step(`Resolve ${role} holder`, async () => {
      const hash = await this.client.readContract({
        address: this.addresses.module,
        abi: BaseModuleAbi,
        functionName: role,
      });
      return this.client.readContract({
        address: this.addresses.module,
        abi: BaseModuleAbi,
        functionName: 'getRoleMember',
        args: [hash, index],
      });
    });
  }

  async fund(address: Address, value: bigint) {
    await this.step(
      `Fund ${address} with ${formatEther(value)} ETH`,
      async () => {
        const balance = await this.client.getBalance({ address });
        await this.client.request({
          method: 'anvil_setBalance' as never,
          params: [address, toHex(balance + value)] as never,
        });
      },
    );
  }

  async sendAs(from: Address, send: () => Promise<Hex>) {
    await this.step(`Send transaction as ${from}`, async () => {
      await this.client.request({
        method: 'anvil_impersonateAccount' as never,
        params: [from] as never,
      });
      try {
        const hash = await send();
        const { status, gasUsed } = await this.step(`Wait for ${hash}`, () =>
          this.client.waitForTransactionReceipt({
            hash,
            timeout: RPC_TIMEOUT_MS,
          }),
        );
        if (status !== 'success') {
          throw new Error(`Transaction ${hash} reverted (gas used ${gasUsed})`);
        }
      } finally {
        await this.client.request({
          method: 'anvil_stopImpersonatingAccount' as never,
          params: [from] as never,
        });
      }
    });
  }
}
