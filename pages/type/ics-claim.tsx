import { PATH } from 'consts/urls';
import { ClaimIcsPage } from 'features/claim-type';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE_ICS_CLAIM} latch>
    <ClaimIcsPage />
  </PageGate>
);

export default Page;
