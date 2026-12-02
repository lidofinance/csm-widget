import { PATH } from 'consts/urls';
import { DeleteKeysPage } from 'features/delete-keys';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.KEYS_DELETE}>
    <DeleteKeysPage />
  </PageGate>
);

export default Page;
