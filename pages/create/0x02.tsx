import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { PATH } from 'consts/urls';
import { CreateOperatorPage } from 'features/create-node-operator';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.CREATE_0x02} latch>
    <CreateOperatorPage type={OPERATOR_TYPE.CSM2_DEF} />
  </PageGate>
);

export default Page;
