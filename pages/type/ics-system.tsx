import { PATH } from 'consts/urls';
import { IcsScoresPage } from 'features/ics';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.TYPE_ICS_SYSTEM}>
    <IcsScoresPage />
  </PageGate>
);

export default Page;
