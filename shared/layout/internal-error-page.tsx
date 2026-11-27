import { Button, ErrorPage } from '@lidofinance/lido-app-ui';
import Head from 'next/head';
import { FC, MouseEvent } from 'react';
import { PATH } from 'consts/urls';
import { Layout } from './layout';

// Full reload resets the app tree that client-side nav would keep stuck
const handleBackClick = (event: MouseEvent<HTMLAnchorElement>) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.location.assign(PATH.HOME);
};

export const InternalErrorPage: FC = () => (
  <Layout pageName="500" dummy="semi">
    <Head>
      <title>Lido | Internal Server Error</title>
    </Head>
    <ErrorPage
      code="500"
      action={
        <Button size="big" href={PATH.HOME} onClick={handleBackClick}>
          Back to dashboard
        </Button>
      }
    />
  </Layout>
);
