import { config } from 'config';
import { PATH } from 'consts/urls';
import {
  createSuperappOperatorsSource,
  Operators,
  OperatorsSourceProvider,
} from 'features/operators';
import { FC, useState } from 'react';
import { Layout } from 'shared/layout';
import { getOperatorName } from 'shared/node-operator';
import { ComingSoon } from './coming-soon';
import { getSdkModule } from './operator-page/get-sdk-module';
import { OperatorView } from './operator-page/operator-view';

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
}) => {
  const sdkModule = getSdkModule(config.defaultChain, Number(moduleId));
  const nodeOperatorId = BigInt(operatorId);
  const title = sdkModule
    ? getOperatorName({ module: sdkModule, nodeOperatorId })
    : `Operator #${operatorId}`;

  return (
    <Layout
      wide
      title={title}
      pageName="NodeOperator"
      breadcrumbs={[
        { label: 'Operators', href: PATH.NODE_OPERATORS },
        { label: title },
      ]}
    >
      {sdkModule ? (
        <OperatorView module={sdkModule} nodeOperatorId={nodeOperatorId} />
      ) : (
        <ComingSoon
          description={`Details of operator #${operatorId} in staking module ${moduleId} will appear here`}
        />
      )}
    </Layout>
  );
};

export const KeySubmitterPage: FC = () => (
  <Layout wide title="Key submitter" pageName="KeySubmitter">
    <ComingSoon description="Key submission for Curated v1 and Simple DVT operators will appear here" />
  </Layout>
);
