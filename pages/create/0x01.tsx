import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { PATH } from 'consts/urls';
import { CreateOperatorPage } from 'features/create-node-operator';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.CREATE_0x01} latch>
    <CreateOperatorPage type={OPERATOR_TYPE.CSM_DEF} />
  </PageGate>
);

export default Page;
