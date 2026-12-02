import { PATH } from 'consts/urls';
import { FC } from 'react';
import { Layout } from 'shared/layout';
import { ComingSoon } from './coming-soon';

export const NodeOperatorsPage: FC = () => (
  <Layout wide title="Operators" pageName="NodeOperators">
    <ComingSoon description="The list of Lido node operators will appear here" />
  </Layout>
);

type NodeOperatorPageProps = { moduleId: string; operatorId: string };

export const NodeOperatorPage: FC<NodeOperatorPageProps> = ({
  moduleId,
  operatorId,
}) => (
  <Layout
    wide
    title={`Operator #${operatorId}`}
    pageName="NodeOperator"
    breadcrumbs={[
      { label: 'Operators', href: PATH.NODE_OPERATORS },
      { label: `Operator #${operatorId}` },
    ]}
  >
    <ComingSoon
      description={`Details of operator #${operatorId} in staking module ${moduleId} will appear here`}
    />
  </Layout>
);

export const KeySubmitterPage: FC = () => (
  <Layout wide title="Key submitter" pageName="KeySubmitter">
    <ComingSoon description="Key submission for Curated v1 and Simple DVT operators will appear here" />
  </Layout>
);
