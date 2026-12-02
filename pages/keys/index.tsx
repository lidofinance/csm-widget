import { PATH } from 'consts/urls';
import { KeysPage } from 'features/view-keys';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.KEYS}>
    <KeysPage />
  </PageGate>
);

export default Page;
