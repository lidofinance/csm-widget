import { PATH } from 'consts/urls';
import { ClaimIdvtcPage } from 'features/claim-type';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE_IDVTC_CLAIM} latch>
    <ClaimIdvtcPage />
  </PageGate>
);

export default Page;
