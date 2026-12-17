import { PATH } from 'consts/urls';
import { TopUpAllocationPage } from 'features/top-up-allocation';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TOP_UP_ALLOCATION}>
    <TopUpAllocationPage />
  </PageGate>
);

export default Page;
