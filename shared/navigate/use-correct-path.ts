import { PATH } from 'consts/urls';
import { NodeOperatorContext } from 'modules/web3/operator-provider/node-operator-provider';
import { useCallback, useContext } from 'react';
import { useShowFlagsState } from 'shared/hooks';
import { resolveNavigable } from './gates/route-terminal';

/** Flags state, or null outside the operator provider (dummy pages, headers) where there is nothing to wait for */
export const useOptionalShowFlagsState = () => {
  // Provider presence is fixed for a mounted component, so hook order is stable
  const hasProvider = !!useContext(NodeOperatorContext);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return hasProvider ? useShowFlagsState() : null;
};

export function useCorrectPath(): (path: PATH) => PATH;
export function useCorrectPath(path: PATH): PATH;
// eslint-disable-next-line func-style
export function useCorrectPath(path?: PATH) {
  const state = useOptionalShowFlagsState();

  const getPath = useCallback(
    (path: PATH) => (state ? resolveNavigable(path, state) : path),
    [state],
  );

  return path === undefined ? getPath : getPath(path);
}
