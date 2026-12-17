import { PATH } from 'consts/urls';
import { DkgFilesPage } from 'features/idvtc/dkg';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.IDVTC_DKG}>
    <DkgFilesPage />
  </PageGate>
);

export default Page;
