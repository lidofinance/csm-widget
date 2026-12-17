import { CreateTypeProvider } from 'modules/web3';
import { FC } from 'react';
import { CreatableOperatorType } from 'shared/hooks';
import { Layout } from 'shared/layout';
import { CreateNodeOperator } from './create-node-operator';

export const CreateOperatorPage: FC<{ type: CreatableOperatorType }> = ({
  type,
}) => (
  <CreateTypeProvider type={type}>
    <Layout wide title="Submit validator keys" pageName="CreateNodeOperator">
      <CreateNodeOperator type={type} />
    </Layout>
  </CreateTypeProvider>
);
