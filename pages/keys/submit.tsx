import { PATH } from 'consts/urls';
import { AddKeysPage } from 'features/add-keys';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.KEYS_SUBMIT}>
    <AddKeysPage />
  </PageGate>
);

export default Page;
