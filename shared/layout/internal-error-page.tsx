import { Button, ErrorPage } from '@lidofinance/lido-app-ui';
import Head from 'next/head';
import { FC, MouseEvent } from 'react';
import { PATH } from 'consts/urls';
import { Layout } from './layout';

type Props = {
  code: string;
  title: string;
  hardReload?: boolean;
};

// Full reload resets the app tree that client-side nav would keep stuck
const handleBackClick = (event: MouseEvent<HTMLAnchorElement>) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.location.assign(PATH.HOME);
};

export const ErrorScreen: FC<Props> = ({ code, title, hardReload }) => (
  <Layout pageName={code} dummy="semi">
    <Head>
      <title>{title}</title>
    </Head>
    <ErrorPage
      code={code}
      action={
        <Button
          size="big"
          href={PATH.HOME}
          onClick={hardReload ? handleBackClick : undefined}
        >
          Back to dashboard
        </Button>
      }
    />
  </Layout>
);

export const InternalErrorPage: FC = () => (
  <ErrorScreen code="500" title="Lido | Internal Server Error" hardReload />
);
