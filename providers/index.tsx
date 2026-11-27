import { LinkProvider } from '@lidofinance/lido-app-ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FC, PropsWithChildren } from 'react';

import { ConfigProvider } from 'config';

import { SurveysAuthProvider } from 'modules/surveys-sdk';
import { NodeOperatorProvider, Web3Provider } from 'modules/web3';
import { AppLink, ExternalLink, GateSupported } from 'shared/navigate';
import { SelectOperatorWatcher } from 'shared/node-operator/choose-operator-modal';
import {
  ActiveOperatorAlertsWatcher,
  NotificationsProvider,
} from 'shared/notifications';
import { hashKey } from 'utils';
import { AddressValidationProvider } from './address-validation-provider';
import { AppEffects } from './app-effects';
import { ModalProvider } from './modal-provider';
import { ThemeProvider } from './theme-provider';

type Props = {
  dummy?: boolean;
  isError?: boolean;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      queryKeyHashFn: hashKey,
    },
  },
});

export const Providers: FC<PropsWithChildren<Props>> = ({
  children,
  dummy,
  isError,
}) => (
  <QueryClientProvider client={queryClient}>
    <ConfigProvider>
      <AppEffects />
      <ThemeProvider>
        {dummy ? (
          <LinkProvider component={AppLink} externalComponent={ExternalLink}>
            <ModalProvider>{children}</ModalProvider>
          </LinkProvider>
        ) : (
          <Web3Provider>
            <AddressValidationProvider>
              <NodeOperatorProvider>
                <LinkProvider
                  component={AppLink}
                  externalComponent={ExternalLink}
                >
                  <ModalProvider>
                    <NotificationsProvider>
                      <SelectOperatorWatcher />
                      <SurveysAuthProvider>
                        {isError ? (
                          children
                        ) : (
                          <GateSupported>
                            <ActiveOperatorAlertsWatcher />
                            {children}
                          </GateSupported>
                        )}
                      </SurveysAuthProvider>
                    </NotificationsProvider>
                  </ModalProvider>
                </LinkProvider>
              </NodeOperatorProvider>
            </AddressValidationProvider>
          </Web3Provider>
        )}
      </ThemeProvider>
    </ConfigProvider>
  </QueryClientProvider>
);
