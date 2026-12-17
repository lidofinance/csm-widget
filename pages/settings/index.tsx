import { PATH } from 'consts/urls';
import { SettingsPage } from 'features/settings';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.SETTINGS}>
    <SettingsPage />
  </PageGate>
);

export default Page;
