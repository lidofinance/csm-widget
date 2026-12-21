import { isModuleCM, moduleMeta } from 'consts/module';
import { WrappedShareView } from 'features/wrapped-2026';
import { cardArtUrls } from 'features/wrapped-2026/story/preload-art';
import type { GetServerSideProps } from 'next';
import type { FC } from 'react';
import { useShowRule } from 'shared/hooks';
import {
  buildShareProps,
  type SharePageProps,
} from 'utilsApi/wrapped-2026/share-props';
import { wrappedStats } from 'utilsApi/wrapped-2026/stats-file';

const Page: FC<SharePageProps> = ({ card }) => {
  const check = useShowRule();
  const hasOwnStory = check('HAS_WRAPPED_2026');

  return <WrappedShareView card={card} hasOwnStory={hasOwnStory} />;
};

export default Page;

export const getServerSideProps: GetServerSideProps<
  SharePageProps & { preloadImages: string[] },
  { token: string }
> = async ({ params }) => {
  if (isModuleCM) return { notFound: true };
  const props = buildShareProps(wrappedStats, params?.token, moduleMeta.host);
  if (!props) return { notFound: true };
  const { identity, operatorType } = props.card;
  return {
    props: { ...props, preloadImages: cardArtUrls(identity, operatorType) },
  };
};
