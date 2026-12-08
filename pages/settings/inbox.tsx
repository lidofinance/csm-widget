import { PATH } from 'consts/urls';
import { AcceptInvitePage } from 'features/accept-invite';
import { PageGate } from 'shared/navigate';

const Page = () => (
  <PageGate path={PATH.SETTINGS_INBOX}>
    <AcceptInvitePage />
  </PageGate>
);

export default Page;
