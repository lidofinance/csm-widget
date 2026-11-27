import { PATH } from 'consts/urls';
import { useDappStatus } from 'modules/web3';
import { FC, PropsWithChildren, useRef } from 'react';
import { useInitialLoading, useShowFlagsState } from 'shared/hooks';
import { LoadingPage, SplashPage } from '../inner-pages';
import { Navigate } from '../navigate';
import { evalPageGate } from './gate-verdict';
import { resolveLatch } from './latch';

type Props = {
  path?: PATH;
  /** Page-data loading, applied after access is granted */
  dataLoading?: boolean;
  /** Keep rendering children for the connected address once access was granted */
  latch?: boolean;
};

export const PageGate: FC<PropsWithChildren<Props>> = ({
  path,
  dataLoading,
  latch,
  children,
}) => {
  const state = useShowFlagsState();
  const { address, isAccountActive } = useDappStatus();
  const latchedForRef = useRef<string | undefined>(undefined);
  const isInitialLoading = useInitialLoading();

  const currentAddress = isAccountActive ? address : undefined;
  const latched =
    !!latch && !!currentAddress && latchedForRef.current === currentAddress;
  if (isInitialLoading && !latched) return <LoadingPage />;

  const verdict = evalPageGate(path, state, latched);
  const redirect =
    verdict.status === 'redirect' ? (
      <Navigate replace path={verdict.to} />
    ) : null;

  let granted = verdict.status === 'ok';
  if (latch) {
    // render-time ref write is safe: resolveLatch is idempotent for equal inputs
    const next = resolveLatch(latchedForRef.current, granted, currentAddress);
    latchedForRef.current = redirect ? undefined : next.latchedFor;
    granted = next.show && !redirect;
  }

  if (granted) return dataLoading ? <SplashPage /> : <>{children}</>;
  return redirect ?? <SplashPage />;
};
