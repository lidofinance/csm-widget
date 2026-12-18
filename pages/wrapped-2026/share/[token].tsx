import { isModuleCM, moduleMeta } from 'consts/module';
import { WrappedShareView } from 'features/wrapped-2026';
import { cardArtUrls } from 'features/wrapped-2026/story/preload-art';
import type { GetServerSideProps } from 'next';
import type { FC } from 'react';
import { useShowRule } from 'shared/hooks';
import { getServerConfig } from 'utilsApi/server-config';
import {
  buildShareProps,
  type ShareParams,
  type SharePageProps,
} from 'utilsApi/wrapped-2026/share-props';
import { wrappedStats } from 'utilsApi/wrapped-2026/stats-file';

const Page: FC<SharePageProps> = ({ operator }) => {
  const check = useShowRule();
  const hasOwnStory =
    check('IS_NODE_OPERATOR') && check('IS_MAINNET') && check('IS_CSM_FAMILY');

  return <WrappedShareView operator={operator} hasOwnStory={hasOwnStory} />;
};

export default Page;

export const getServerSideProps: GetServerSideProps<
  SharePageProps & { preloadImages: string[] },
  ShareParams
> = async ({ params }) => {
  if (isModuleCM) return { notFound: true };
  const props = buildShareProps(
    wrappedStats,
    getServerConfig().wrappedShareSecret,
    params ?? {},
    moduleMeta.host,
  );
  if (!props) return { notFound: true };
  const { identity, operatorType } = props.operator;
  return {
    props: { ...props, preloadImages: cardArtUrls(identity, operatorType) },
  };
};
