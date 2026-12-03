import { PATH } from 'consts/urls';
import { MyOperatorsPage } from 'features/my-operators';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.MY_OPERATORS}>
    <MyOperatorsPage />
  </PageGate>
);

export default Page;
