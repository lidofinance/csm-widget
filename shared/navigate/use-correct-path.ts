import { PATH } from 'consts/urls';
import { useCallback } from 'react';
import { resolveNavigable } from './gates/route-terminal';
import { useOptionalShowFlagsState } from './use-optional-show-flags-state';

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
