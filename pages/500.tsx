import { GetStaticProps } from 'next';
import { InternalErrorPage } from 'shared/layout/internal-error-page';

export default InternalErrorPage;

export const getStaticProps: GetStaticProps = () => ({
  props: { isError: true },
});
