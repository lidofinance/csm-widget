import { PATH } from 'consts/urls';
import { FC, ReactNode, useEffect, useRef } from 'react';
import { pendingRules, resolveTerminal } from './gates/route-terminal';
import { usePendingWarning } from './gates/use-pending-warning';
import { SplashPage } from './inner-pages';
import { useOptionalShowFlagsState } from './use-optional-show-flags-state';
import { useNavigate } from './use-navigate';

type Props = {
  path: PATH;
  query?: Record<string, string>;
  replace?: boolean;
  fallback?: ReactNode;
};

export const Navigate: FC<Props> = ({
  path,
  query,
  replace,
  fallback = <SplashPage />,
}) => {
  const navigate = useNavigate(true);
  const state = useOptionalShowFlagsState();
  const ready = !state || resolveTerminal(path, state).status === 'ready';
  const stateRef = useRef(state);
  stateRef.current = state;
  const search = query ? new URLSearchParams(query).toString() : '';

  useEffect(() => {
    if (!ready) return;
    const parsed = search
      ? Object.fromEntries(new URLSearchParams(search))
      : undefined;
    void navigate(path, parsed, { replace });
  }, [ready, navigate, path, search, replace]);

  usePendingWarning(!ready, `<Navigate> to ${path}`, () =>
    stateRef.current ? pendingRules(path, stateRef.current) : [],
  );

  return <>{fallback}</>;
};
