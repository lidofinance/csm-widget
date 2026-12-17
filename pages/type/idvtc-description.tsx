import { PATH } from 'consts/urls';
import { IdvtcDescriptionPage } from 'features/idvtc';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE_IDVTC_DESCRIPTION}>
    <IdvtcDescriptionPage />
  </PageGate>
);

export default Page;
