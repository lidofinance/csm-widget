import { PATH } from 'consts/urls';
import { MembersPage } from 'features/idvtc/members';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.IDVTC_MEMBERS}>
    <MembersPage />
  </PageGate>
);

export default Page;
