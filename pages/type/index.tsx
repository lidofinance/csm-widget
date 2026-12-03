import { PATH } from 'consts/urls';
import { OperatorTypePage } from 'features/operator-type';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE}>
    <OperatorTypePage />
  </PageGate>
);

export default Page;
