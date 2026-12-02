import { FC } from 'react';
import { Layout } from 'shared/layout';
import { ProtocolOverview } from './overview';

export const OverviewPage: FC = () => (
  <Layout wide title="Overview" pageName="ProtocolOverview">
    <ProtocolOverview />
  </Layout>
);
