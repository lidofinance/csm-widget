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
import { mainnet } from 'wagmi/chains';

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
import { useRpcUrl } from 'config/rpc';
import { walletMetricProps } from 'consts/matomo-wallets-events';

import {
  backendTransport,
  batchConfig,
  guardedFallbackTransport,
} from './transport';
import { wagmiChainMap } from './chains';
import { WalletRestoreProvider } from './wallet-restore';
import { LidoSDKProvider } from './lido-sdk';
import { http, PublicClient } from 'viem';
import invariant from 'tiny-invariant';
import { CHAINS } from '@lidofinance/lido-ethereum-sdk';

const WALLETS_PINNED: WalletIdsEthereum[] = [
  'browserExtension',
  'walletConnect',
];

const defaultChain = wagmiChainMap[config.defaultChain];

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
  const { themeName } = useThemeToggle();

  const rpcUrl = useRpcUrl(config.defaultChain);
  const rpcUrlMainnet = useRpcUrl(CHAINS.Mainnet);

  const mainnetConfig = useMemo(
    () =>
      createConfig({
        chains: [mainnet],
        ssr: true,
        ccipRead: false,
        connectors: [],
        batch: {
          multicall: false,
        },
        pollingInterval: config.PROVIDER_POLLING_INTERVAL,
        transports: {
          [mainnet.id]: fallback([
            // api/rpc
            backendTransport(rpcUrlMainnet),
            // fallback rpc from wagmi.chains like cloudfare-eth
            http(undefined, {
              batch: batchConfig,
              name: 'default public RPC URL',
            }),
          ]),
        },
      }),
    [rpcUrlMainnet],
  );

  const publicClientMainnet = usePublicClient({
    config: mainnetConfig,
  });

  const { wagmiConfig, reefKnotConfig, walletsModalConfig } = useMemo(() => {
    return getDefaultConfig({
      // Reef-Knot config args
      rpc: { [defaultChain.id]: rpcUrl },
      defaultChain,
      walletconnectProjectId: config.walletconnectProjectId,
      walletsList: WalletsListEthereum,

      // Wagmi config args
      transports: {
        [defaultChain.id]: guardedFallbackTransport([backendTransport(rpcUrl)]),
      },
      chains: [defaultChain],
      autoConnect: true,
      ssr: true,
      ccipRead: false,
      pollingInterval: config.PROVIDER_POLLING_INTERVAL,
      batch: {
        multicall: false,
      },

      // Wallets config args
      ...getDefaultWalletsModalConfig(),
      ...walletMetricProps,
      walletsPinned: WALLETS_PINNED,
    });
  }, [rpcUrl]);

  const mainnetValue = useMemo(
    () => ({ mainnetConfig, publicClientMainnet }),
    [mainnetConfig, publicClientMainnet],
  );

  return (
    <Web3ProviderContext.Provider value={mainnetValue}>
      {/* default wagmi autoConnect, MUST be false in our case, because we use custom autoConnect from Reef Knot */}
      <WagmiProvider config={wagmiConfig} reconnectOnMount={false}>
        <ReefKnotProvider config={reefKnotConfig}>
          <ReefKnotWalletsModal
            config={walletsModalConfig}
            theme={themeName === 'dark' ? 'dark' : 'light'}
          />

          <WalletRestoreProvider>
            <LidoSDKProvider>{children}</LidoSDKProvider>
          </WalletRestoreProvider>
        </ReefKnotProvider>
      </WagmiProvider>
    </Web3ProviderContext.Provider>
  );
};
