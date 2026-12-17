import {
  useDappStatus,
  useModule,
  useNodeOperator,
  useSmVersionSupported,
} from 'modules/web3';
import { FC, PropsWithChildren, ReactNode } from 'react';
import { LoadingPage, UnsupportedPage } from '../inner-pages';

type Props = {
  fallback?: ReactNode;
  unsupported?: ReactNode;
  failed?: ReactNode;
};

export const GateSupported: FC<PropsWithChildren<Props>> = ({
  fallback = <LoadingPage />,
  unsupported = <UnsupportedPage />,
  failed = fallback,
  children,
}) => {
  const { isAccountActive } = useDappStatus();
  const { isPending: isOperatorPending } = useNodeOperator();
  const { module } = useModule();
  // no module yet → checks every deployed module; wait for the operator so we check the right one
  const { data: isSupported, isPending } = useSmVersionSupported(module);

  if (isPending || (isAccountActive && isOperatorPending)) {
    return <>{fallback}</>;
  }
  // a failed check is neither supported nor "being upgraded"
  if (isSupported === undefined) return <>{failed}</>;
  return <>{isSupported ? children : unsupported}</>;
};
