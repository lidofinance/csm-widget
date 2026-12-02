import { PATH } from 'consts/urls';
import { CommunityStakingPage } from 'features/validate-with-lido';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.CSM}>
    <CommunityStakingPage />
  </PageGate>
);

export default Page;
