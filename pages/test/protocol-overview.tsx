import { ProtocolOverview } from 'features/protocol-overview';
import { MockProtocolOverviewProvider } from 'mock/protocol-overview/mock-providers';
import { parseProtocolOverviewVariant } from 'mock/protocol-overview/variants';
import { useRouter } from 'next/router';
import { FC } from 'react';
import { Layout } from 'shared/layout';
import { getTestProps } from 'utilsApi';

// ?variant=default | loading | empty | over-limit | no-history
const ProtocolOverviewTestPage: FC = () => {
  const router = useRouter();
  if (!router.isReady) return null;

  const variant = parseProtocolOverviewVariant(router.query.variant);

  return (
    <Layout dummy wide title="Protocol overview stand">
      <MockProtocolOverviewProvider key={variant} variant={variant}>
        <ProtocolOverview />
      </MockProtocolOverviewProvider>
    </Layout>
  );
};

export default ProtocolOverviewTestPage;

export const getStaticProps = getTestProps;
