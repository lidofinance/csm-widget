import { PATH } from 'consts/urls';
import { Type0x02Page } from 'features/operator-type';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE_0X02}>
    <Type0x02Page />
  </PageGate>
);

export default Page;
