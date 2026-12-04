import {
  useDappStatus,
  useModule,
  useNodeOperator,
  useSmVersionSupported,
} from 'modules/web3';
import { useRouter } from 'next/router';
import { FC, PropsWithChildren, ReactNode } from 'react';
import { LoadingPage, UnsupportedPage } from '../inner-pages';
import { GatePendingProvider, isProtocolPagePath } from './gate-pending';

type Props = {
  fallback?: ReactNode;
  unsupported?: ReactNode;
};

export const GateSupported: FC<PropsWithChildren<Props>> = ({
  fallback = <LoadingPage />,
  unsupported = <UnsupportedPage />,
  children,
}) => {
  const { isAccountActive } = useDappStatus();
  const { isPending: isOperatorPending } = useNodeOperator();
  const { module } = useModule();
  // no module yet → checks every deployed module; wait for the operator so we check the right one
  const { data: isSupported, isPending } = useSmVersionSupported(module);
  const { pathname } = useRouter();

  const isChecking = isPending || (isAccountActive && isOperatorPending);
  if (isChecking && !isProtocolPagePath(pathname)) {
    return <>{fallback}</>;
  }
  if (!isChecking && !isSupported) {
    return <>{unsupported}</>;
  }
  // Same tree while checking and after, so a protocol page is not remounted
  return (
    <GatePendingProvider value={isChecking}>{children}</GatePendingProvider>
  );
};
