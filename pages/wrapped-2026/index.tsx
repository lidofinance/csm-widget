import { PATH } from 'consts/urls';
import { Wrapped2026Page } from 'features/wrapped-2026';
import { Gate, GateLoaded, Navigate } from 'shared/navigate';

const Page = () => (
  <GateLoaded>
    <Gate rule="IS_CSM_FAMILY" fallback={<Navigate path={PATH.HOME} />}>
      <Gate rule="IS_MAINNET" fallback={<Navigate path={PATH.HOME} />}>
        <Gate rule="IS_NODE_OPERATOR" fallback={<Navigate path={PATH.HOME} />}>
          <Wrapped2026Page />
        </Gate>
      </Gate>
    </Gate>
  </GateLoaded>
);

export default Page;
