import { PATH } from 'consts/urls';
import { CreateNodeOperatorPage } from 'features/create-node-operator';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.CREATE_CM} latch>
    <CreateNodeOperatorPage />
  </PageGate>
);

export default Page;
