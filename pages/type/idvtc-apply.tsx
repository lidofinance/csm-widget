import { PATH } from 'consts/urls';
import { IdvtcApplyPage } from 'features/idvtc';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE_IDVTC_APPLY}>
    <IdvtcApplyPage />
  </PageGate>
);

export default Page;
