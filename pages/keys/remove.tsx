import { PATH } from 'consts/urls';
import { Navigate, PageGate } from 'shared/navigate';

const QUERY = { mode: 'remove' };

const Page = () => (
  <PageGate>
    <Navigate replace path={PATH.KEYS_DELETE} query={QUERY} />
  </PageGate>
);

export default Page;
