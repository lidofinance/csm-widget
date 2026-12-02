import { PATH } from 'consts/urls';
import { ClaimBondPage } from 'features/claim-bond';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.BOND_CLAIM}>
    <ClaimBondPage />
  </PageGate>
);

export default Page;
