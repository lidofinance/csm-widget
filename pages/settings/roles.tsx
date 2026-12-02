import { PATH } from 'consts/urls';
import { Navigate, PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate>
    <Navigate path={PATH.SETTINGS} />
  </PageGate>
);

export default Page;
