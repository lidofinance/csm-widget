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
import { Providers } from 'providers';
import { FC, PropsWithChildren, memo } from 'react';
import { AppShellLoader, ErrorBoundary } from 'shared/components';
import { useIsClient } from 'shared/hooks';
import { InternalErrorPage } from 'shared/layout';
import { GateSupported } from 'shared/navigate';
import { ActiveOperatorAlertsWatcher } from 'shared/notifications';
import { nprogress } from 'utils';
import { MaintenancePage } from 'features/welcome/maintenance-page';

// Visualize route changes
nprogress();

const Page = memo(({ Component, pageProps }: AppProps) => (
  <Component {...pageProps} />
));

type AppParams = {
  isError?: boolean;
  dummy?: boolean;
};

const useAppReady = (isError: boolean) => {
  const router = useRouter();
  const isClient = useIsClient();
  // Next never marks the router ready on /404
  return isClient && (router.isReady || isError);
};

const SupportedGate: FC<PropsWithChildren<{ enabled: boolean }>> = ({
  enabled,
  children,
}) =>
  enabled ? (
    <GateSupported failed={<InternalErrorPage />}>
      <ActiveOperatorAlertsWatcher />
      {children}
    </GateSupported>
  ) : (
    <>{children}</>
  );

const App = (props: AppProps<AppParams>): JSX.Element => {
  const { isError = false, dummy = false } = props.pageProps ?? {};
  const { asPath } = useRouter();
  const isReady = useAppReady(isError);
  const isMaintenance = config.maintenance;
  const web3 = !isMaintenance && !dummy;

  const page = isMaintenance ? <MaintenancePage /> : <Page {...props} />;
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
      {isReady ? (
        <ErrorBoundary
          resetKey={asPath}
          fallback={<Providers web3={false}>{fallbackPage}</Providers>}
        >
          <Providers web3={web3}>
            <SupportedGate enabled={web3 && !isError}>{page}</SupportedGate>
          </Providers>
        </ErrorBoundary>
      ) : (
        <AppShellLoader />
      )}
    </>
  );
};

export default App;
