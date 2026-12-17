import { PATH } from 'consts/urls';
import { DashboardPage } from 'features/dashboard';
import { ValidatePage } from 'features/validate-with-lido';
import { FC } from 'react';
import { Gate, PageGate } from 'shared/navigate';

const Page: FC = () => (
  <PageGate path={PATH.HOME}>
    <Gate rule="HAS_ANY_ROLE" fallback={<ValidatePage />}>
      <DashboardPage />
    </Gate>
  </PageGate>
);

export default Page;
