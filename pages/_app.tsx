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
import { memo } from 'react';
import {
  AppShellLoader,
  ErrorBoundary,
  SecurityStatusBanner,
} from 'shared/components';
import { useIsClient } from 'shared/hooks';
import { nprogress } from 'utils';
import { MaintenancePage } from 'features/welcome/maintenance-page';
import { getPageTitle } from 'shared/layout/page-title';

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

const AppWrapper = (props: AppProps<AppParams>): JSX.Element => {
  const { pageProps } = props;
  const { isReady, pathname, query } = useRouter();
  const title = `${getPageTitle(pathname, query) ?? WIDGET_TITLE} | Lido`;
  const isClient = useIsClient();
  const isError = !!pageProps?.isError;
  // Next never marks the router ready on /404
  const isMounted = isClient && (isReady || isError);
  const isMaintenance = config.maintenance;

  const renderApp = (dummy?: boolean) => (
    <Providers dummy={dummy} isError={isError}>
      <Toaster position="bottom-center" />
      {isMaintenance ? <MaintenancePage /> : <MemoApp {...props} />}
      <SecurityStatusBanner />
    </Providers>
  );

  const renderContent = () => {
    if (!isMounted) return <AppShellLoader />;
    // error pages must still render if the wallet/SDK tree is what's failing
    if (isError) {
      return (
        <ErrorBoundary fallback={renderApp(true)}>{renderApp()}</ErrorBoundary>
      );
    }
    return renderApp(isMaintenance || pageProps?.dummy);
  };

  return (
    <>
      {/* see https://nextjs.org/docs/messages/no-document-viewport-meta */}
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {/* one string child: SSR would put <!-- --> between text parts */}
        <title>{title}</title>
      </Head>
      {renderContent()}
    </>
  );
};

export default AppWrapper;
