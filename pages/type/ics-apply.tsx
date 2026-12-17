import { PATH } from 'consts/urls';
import { IcsApplyPage } from 'features/ics';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE_ICS_APPLY}>
    <IcsApplyPage />
  </PageGate>
);

export default Page;
