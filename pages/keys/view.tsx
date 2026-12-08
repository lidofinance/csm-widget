import { PATH } from 'consts/urls';
import { Navigate, PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate>
    <Navigate replace path={PATH.KEYS} />
  </PageGate>
);

export default Page;
