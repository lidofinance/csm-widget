import { PATH } from 'consts/urls';
import { useDappStatus } from 'modules/web3';
import { FC, PropsWithChildren, useLayoutEffect, useRef } from 'react';
import { useInitialLoading, useShowFlagsState } from 'shared/hooks';
import { LoadingPage } from '../inner-pages';
import { Navigate } from '../navigate';
import { evalRoute } from './gate-verdict';
import { pendingRules } from './route-terminal';
import { usePendingWarning } from './use-pending-warning';

type Props = {
  path?: PATH;
  /** Keep rendering children for the connected address once access was granted */
  latch?: boolean;
};

export const PageGate: FC<PropsWithChildren<Props>> = ({
  path,
  latch,
  children,
}) => {
  const state = useShowFlagsState();
  const { address, isAccountActive } = useDappStatus();
  const latchedFor = useRef<string | undefined>(undefined);
  const isInitialLoading = useInitialLoading();

  const current = isAccountActive ? address : undefined;
  const latched = !!latch && !!current && latchedFor.current === current;
  const loading = isInitialLoading && !latched;
  const verdict = loading ? undefined : evalRoute(path, state, latched);

  // Written after commit so a discarded render cannot latch
  const keepsLatch =
    verdict?.status === 'ok' || (verdict?.status === 'pending' && latched);
  const nextLatch = keepsLatch ? current : undefined;
  useLayoutEffect(() => {
    if (latch) latchedFor.current = nextLatch;
  });

  const stuck = verdict?.status === 'pending' && !latched;
  const stateRef = useRef(state);
  stateRef.current = state;
  usePendingWarning(stuck, `<PageGate> ${path}`, () =>
    pendingRules(path, stateRef.current),
  );

  if (!verdict) return <LoadingPage />;
  if (verdict.status === 'redirect') {
    return <Navigate replace path={verdict.to} />;
  }
  if (stuck) return <LoadingPage />;
  return <>{children}</>;
};
