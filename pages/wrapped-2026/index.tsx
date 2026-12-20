import { PATH } from 'consts/urls';
import { Wrapped2026Page } from 'features/wrapped-2026';
import { Gate, GateLoaded, Navigate } from 'shared/navigate';

const Page = () => (
  <GateLoaded>
    <Gate rule="HAS_WRAPPED_2026" fallback={<Navigate path={PATH.HOME} />}>
      <Wrapped2026Page />
    </Gate>
  </GateLoaded>
);

export default Page;
