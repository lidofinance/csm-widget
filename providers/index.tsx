import {
  CookieThemeProvider,
  LinkProvider,
  Toaster,
} from '@lidofinance/lido-app-ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FC, PropsWithChildren } from 'react';

import { ConfigProvider } from 'config';

import { SurveysAuthProvider } from 'modules/surveys-sdk';
import { NodeOperatorProvider, Web3Provider } from 'modules/web3';
import { ShowFlagsProvider } from 'shared/hooks';
import { AppLink, ExternalLink } from 'shared/navigate';
import { SelectOperatorGate } from 'shared/node-operator/choose-operator-modal';
import { NotificationsProvider } from 'shared/notifications';
import { hashKey } from 'utils';
import { AddressValidationProvider } from 'shared/address-validation';
import { AppEffects } from './app-effects';
import { ModalProvider } from 'shared/modal';
import { SecurityStatusBanner } from 'shared/components/security-status-banner';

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
    <AddressValidationProvider>
      <NodeOperatorProvider>
        <ShowFlagsProvider>
          <ModalProvider>
            <NotificationsProvider>
              <SelectOperatorGate />
              <SurveysAuthProvider>
                {children}
                <SecurityStatusBanner />
              </SurveysAuthProvider>
            </NotificationsProvider>
          </ModalProvider>
        </ShowFlagsProvider>
      </NodeOperatorProvider>
    </AddressValidationProvider>
  </Web3Provider>
);

export const Providers: FC<PropsWithChildren<Props>> = ({ children, web3 }) => (
  <QueryClientProvider client={queryClient}>
    <ConfigProvider>
      <AppEffects />
      <CookieThemeProvider>
        <LinkProvider component={AppLink} externalComponent={ExternalLink}>
          {web3 ? (
            <OperatorProviders>{children}</OperatorProviders>
          ) : (
            <ModalProvider>{children}</ModalProvider>
          )}
          <Toaster position="bottom-center" />
        </LinkProvider>
      </CookieThemeProvider>
    </ConfigProvider>
  </QueryClientProvider>
);
