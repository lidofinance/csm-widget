import { PATH } from 'consts/urls';
import { DelayedPenaltyReportPage } from 'features/delayed-penalty';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.DELAYED_PENALTY_REPORT}>
    <DelayedPenaltyReportPage />
  </PageGate>
);

export default Page;
