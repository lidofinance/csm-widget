import { PATH } from 'consts/urls';
import { SplitsPage } from 'features/change-role';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.SETTINGS_SPLITS}>
    <SplitsPage />
  </PageGate>
);

export default Page;
