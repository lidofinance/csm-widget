import { PATH } from 'consts/urls';
import { GeneralPage } from 'features/general';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.SETTINGS_GENERAL}>
    <GeneralPage />
  </PageGate>
);

export default Page;
