import { CookieThemeProvider, LinkProvider } from '@lidofinance/lido-app-ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FC, PropsWithChildren } from 'react';

import { ConfigProvider } from 'config';

import { SurveysAuthProvider } from 'modules/surveys-sdk';
import { NodeOperatorProvider, Web3Provider } from 'modules/web3';
import { AppLink, ExternalLink } from 'shared/navigate';
import { SelectOperatorWatcher } from 'shared/node-operator/choose-operator-modal';
import { NotificationsProvider } from 'shared/notifications';
import { hashKey } from 'utils';
import { AddressValidationProvider } from './address-validation-provider';
import { AppEffects } from './app-effects';
import { ModalProvider } from './modal-provider';

type Props = {
  web3: boolean;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      queryKeyHashFn: hashKey,
    },
  },
});

const OperatorProviders: FC<PropsWithChildren> = ({ children }) => (
  <Web3Provider>
    <NodeOperatorProvider>
      <ModalProvider>
        <NotificationsProvider>
          <SelectOperatorWatcher />
          <SurveysAuthProvider>{children}</SurveysAuthProvider>
        </NotificationsProvider>
      </ModalProvider>
    </NodeOperatorProvider>
  </Web3Provider>
);

export const Providers: FC<PropsWithChildren<Props>> = ({ children, web3 }) => (
  <QueryClientProvider client={queryClient}>
    <ConfigProvider>
      <AppEffects />
      <CookieThemeProvider>
        <AddressValidationProvider>
          <LinkProvider component={AppLink} externalComponent={ExternalLink}>
            {web3 ? (
              <OperatorProviders>{children}</OperatorProviders>
            ) : (
              <ModalProvider>{children}</ModalProvider>
            )}
          </LinkProvider>
        </AddressValidationProvider>
      </CookieThemeProvider>
    </ConfigProvider>
  </QueryClientProvider>
);
