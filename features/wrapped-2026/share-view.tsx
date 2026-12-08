import { Button } from '@lidofinance/lido-ui';
import { PATH } from 'consts/urls';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FC } from 'react';
import { Stack } from 'shared/components';
import { Layout } from 'shared/layout';
import { LocalLink } from 'shared/navigate';
import styled from 'styled-components';
import { CollectibleCard } from './card/collectible-card';
import { COPY } from './copy';
import { useWrappedStats } from './data/use-wrapped-stats';
import { parseShareParams } from './logic/share';

const CardSkeleton = styled.div`
  width: 380px;
  height: 475px;
  border-radius: 27px;
  background: var(--lido-color-foreground);
`;

const Message = styled.p`
  text-align: center;
  font-weight: 700;
`;

export const WrappedShareView: FC = () => {
  const { query } = useRouter();
  const params = parseShareParams(query);
  const { data, isPending, isError, refetch } = useWrappedStats(
    params?.module,
    params?.id,
  );

  const renderBody = () => {
    if (!params) return <Message>{COPY.share.invalid}</Message>;
    if (isError)
      return (
        <>
          <Message>{COPY.error.title}</Message>
          <Button size="sm" variant="outlined" onClick={() => void refetch()}>
            {COPY.error.retry}
          </Button>
        </>
      );
    if (isPending) return <CardSkeleton data-testid="wrappedShareLoading" />;
    if (!data.operator) return <Message>{COPY.share.invalid}</Message>;
    return (
      <>
        <CollectibleCard operator={data.operator} />
        <LocalLink href={PATH.HOME}>
          <Button size="sm">{COPY.share.cta}</Button>
        </LocalLink>
      </>
    );
  };

  return (
    <Layout dummy="semi" pageName="wrapped-2026-share">
      <Head>
        <title>CSM Wrapped 2026</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Stack direction="column" center gap="lg">
        {renderBody()}
      </Stack>
    </Layout>
  );
};
