import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useMemo,
} from 'react';
import {
  Config,
  WagmiProvider,
  createConfig,
  fallback,
  usePublicClient,
} from 'wagmi';
import * as wagmiChains from 'wagmi/chains';

import {
  ReefKnotProvider,
  WalletIdsEthereum,
  WalletsListEthereum,
  getDefaultConfig,
  getDefaultWalletsModalConfig,
} from 'reef-knot';
import { ReefKnotWalletsModal } from '@reef-knot/ui-lido';

import { useThemeToggle } from '@lidofinance/lido-app-ui';

import { config } from 'config';
import { useGetRpcUrlByChainId } from 'config/rpc';
import { useUserConfig } from 'config/user-config';
import { walletMetricProps } from 'consts/matomo-wallets-events';

import { useWeb3Transport } from './use-web3-transport';
import { LidoSDKProvider } from './lido-sdk';
import { http, PublicClient } from 'viem';
import invariant from 'tiny-invariant';
import { CHAINS } from '@lidofinance/lido-ethereum-sdk';

type ChainsList = [wagmiChains.Chain, ...wagmiChains.Chain[]];

const WALLETS_PINNED: WalletIdsEthereum[] = [
  'browserExtension',
  'walletConnect',
];

// Contract reads go out as Multicall3 aggregate3 calls; /api/rpc checks
// every inner target against its allowlist (utilsApi/api/validation.ts)
const MULTICALL_CONFIG = {
  wait: config.MULTICALL_BATCH_TIME,
  batchSize: config.MULTICALL_MAX_CALLDATA,
};

export const wagmiChainMap = Object.values(wagmiChains).reduce(
  (acc, chain) => {
    acc[chain.id] = chain;
    return acc;
  },
  {} as Record<number, wagmiChains.Chain>,
);

type Web3ProviderContextValue = {
  mainnetConfig: Config;
  publicClientMainnet: PublicClient;
};

const Web3ProviderContext = createContext<Web3ProviderContextValue | null>(
  null,
);
Web3ProviderContext.displayName = 'Web3ProviderContext';

export const useMainnetOnlyWagmi = () => {
  const value = useContext(Web3ProviderContext);
  invariant(value, 'useMainnetOnlyWagmi was used outside of Web3Provider');
  return value;
};

export const Web3Provider: FC<PropsWithChildren> = ({ children }) => {
  const {
    defaultChain: defaultChainId,
    walletconnectProjectId,
    isWalletConnectionAllowed,
  } = useUserConfig();
  const { themeName } = useThemeToggle();

  const { supportedChains, defaultChain } = useMemo(() => {
    const defaultChain = wagmiChainMap[defaultChainId];
    return {
      supportedChains: [defaultChain] as ChainsList,
      defaultChain,
    };
  }, [defaultChainId]);

  const getRpcUrlByChainId = useGetRpcUrlByChainId();

  const backendRPC: Record<number, string> = useMemo(
    () => ({ [defaultChainId]: getRpcUrlByChainId(defaultChainId) }),
    [defaultChainId, getRpcUrlByChainId],
  );
  const transportMap = useWeb3Transport(supportedChains, backendRPC);

  const mainnetConfig = useMemo(() => {
    const batchConfig = {
      wait: config.PROVIDER_BATCH_TIME,
      batchSize: config.PROVIDER_MAX_BATCH,
    };

    const rpcUrlMainnet = getRpcUrlByChainId(CHAINS.Mainnet);

    return createConfig({
      chains: [wagmiChains.mainnet],
      ssr: true,
      ccipRead: false,
      connectors: [],
      batch: { multicall: MULTICALL_CONFIG },
      pollingInterval: config.PROVIDER_POLLING_INTERVAL,
      transports: {
        [wagmiChains.mainnet.id]: fallback([
          // api/rpc
          http(rpcUrlMainnet, {
            batch: batchConfig,
            name: rpcUrlMainnet,
          }),
          // fallback rpc from wagmi.chains like cloudfare-eth
          http(undefined, {
            batch: batchConfig,
            name: 'default public RPC URL',
          }),
        ]),
      },
    });
  }, [getRpcUrlByChainId]);

  const publicClientMainnet = usePublicClient({
    config: mainnetConfig,
  });

  const { wagmiConfig, reefKnotConfig, walletsModalConfig } = useMemo(() => {
    return getDefaultConfig({
      // Reef-Knot config args
      rpc: backendRPC,
      defaultChain: defaultChain,
      walletconnectProjectId,
      walletsList: WalletsListEthereum,

      // Wagmi config args
      transports: transportMap,
      chains: supportedChains,
      autoConnect: isWalletConnectionAllowed,
      ssr: true,
      ccipRead: false,
      pollingInterval: config.PROVIDER_POLLING_INTERVAL,
      batch: { multicall: MULTICALL_CONFIG },

      // Wallets config args
      ...getDefaultWalletsModalConfig(),
      ...walletMetricProps,
      walletsPinned: WALLETS_PINNED,
    });
  }, [
    backendRPC,
    supportedChains,
    defaultChain,
    walletconnectProjectId,
    isWalletConnectionAllowed,
    transportMap,
  ]);

  return (
    <Web3ProviderContext.Provider
      value={{ mainnetConfig, publicClientMainnet }}
    >
      {/* default wagmi autoConnect, MUST be false in our case, because we use custom autoConnect from Reef Knot */}
      <WagmiProvider config={wagmiConfig} reconnectOnMount={false}>
        <ReefKnotProvider config={reefKnotConfig}>
          <ReefKnotWalletsModal
            config={walletsModalConfig}
            theme={themeName === 'dark' ? 'dark' : 'light'}
          />

          <LidoSDKProvider>{children}</LidoSDKProvider>
        </ReefKnotProvider>
      </WagmiProvider>
    </Web3ProviderContext.Provider>
  );
};
