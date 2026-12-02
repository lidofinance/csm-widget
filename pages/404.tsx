import { GetStaticProps } from 'next';
import { FC } from 'react';
import { ErrorScreen } from 'shared/layout/internal-error-page';

const Page404: FC = () => (
  <ErrorScreen code="404" title="Lido | Page Not Found" />
);

export default Page404;

export const getStaticProps: GetStaticProps = () => ({
  props: { isError: true },
});
