import { PATH } from 'consts/urls';
import { BondRewardsPage } from 'features/bond-rewards';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.BOND}>
    <BondRewardsPage />
  </PageGate>
);

export default Page;
