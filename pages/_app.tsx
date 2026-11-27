import 'utils/zod-jitless';
import 'nprogress/nprogress.css';
import '@lidofinance/lido-app-ui/index.css';
import '@reef-knot/ui-lido/styles.css';
import 'styles/global.css';

import { config } from 'config';
import { WIDGET_TITLE } from 'consts/module';
import { AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Toaster } from '@lidofinance/lido-app-ui';
import { Providers } from 'providers';
import { FC, memo } from 'react';
import {
  AppShellLoader,
  ErrorBoundary,
  SecurityStatusBanner,
} from 'shared/components';
import { useIsClient } from 'shared/hooks';
import { InternalErrorPage } from 'shared/layout';
import { GateSupported } from 'shared/navigate';
import { ActiveOperatorAlertsWatcher } from 'shared/notifications';
import { nprogress } from 'utils';
import { MaintenancePage } from 'features/welcome/maintenance-page';

// Visualize route changes
nprogress();

const App = (props: AppProps) => {
  const { Component, pageProps } = props;

  return <Component {...pageProps} />;
};

const MemoApp = memo(App);

type AppParams = {
  isError?: boolean;
  dummy?: boolean;
};

const Chrome: FC = () => (
  <>
    <Toaster position="bottom-center" />
    <SecurityStatusBanner />
  </>
);

const AppWrapper = (props: AppProps<AppParams>): JSX.Element => {
  const { pageProps } = props;
  const router = useRouter();
  const isClient = useIsClient();
  const isError = !!pageProps?.isError;
  // Next never marks the router ready on /404
  const isMounted = isClient && (router.isReady || isError);
  const isMaintenance = config.maintenance;
  const web3 = !isMaintenance && !pageProps?.dummy;

  const page = isMaintenance ? <MaintenancePage /> : <MemoApp {...props} />;
  // error pages must still render if the wallet/SDK tree is what's failing
  const fallbackPage = isError || isMaintenance ? page : <InternalErrorPage />;

  return (
    <>
      {/* see https://nextjs.org/docs/messages/no-document-viewport-meta */}
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no"
        />
        <title>{WIDGET_TITLE} | Lido</title>
      </Head>
      {isMounted ? (
        <ErrorBoundary
          resetKey={router.asPath}
          fallback={
            <Providers web3={false}>
              {fallbackPage}
              <Chrome />
            </Providers>
          }
        >
          <Providers web3={web3}>
            {web3 && !isError ? (
              <GateSupported failed={<InternalErrorPage />}>
                <ActiveOperatorAlertsWatcher />
                {page}
              </GateSupported>
            ) : (
              page
            )}
            <Chrome />
          </Providers>
        </ErrorBoundary>
      ) : (
        <AppShellLoader />
      )}
    </>
  );
};

export default AppWrapper;
