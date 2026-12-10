import { config } from 'config';
import { PATH } from 'consts/urls';
import {
  createSuperappOperatorsSource,
  Operators,
  OperatorsSourceProvider,
} from 'features/operators';
import { FC, useState } from 'react';
import { Layout } from 'shared/layout';
import { ComingSoon } from './coming-soon';

export const NodeOperatorsPage: FC = () => {
  // Read at render: the runtime config is not there when the module loads
  const [source] = useState(() =>
    createSuperappOperatorsSource(config.defaultChain),
  );
  return (
    <Layout wide title="Operators" pageName="NodeOperators">
      <OperatorsSourceProvider source={source}>
        <Operators />
      </OperatorsSourceProvider>
    </Layout>
  );
};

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
