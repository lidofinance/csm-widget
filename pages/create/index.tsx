import { PATH } from 'consts/urls';
import { CreateFlow } from 'features/create-node-operator';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.CREATE}>
    <CreateFlow />
  </PageGate>
);

export default Page;
