import { PATH } from 'consts/urls';
import { useCallback } from 'react';
import { resolveNavigable } from './gates/route-terminal';
import { useOptionalShowFlagsState } from './use-optional-show-flags-state';

export const useCorrectPath = () => {
  const state = useOptionalShowFlagsState();

  return useCallback(
    (path: PATH) => (state ? resolveNavigable(path, state) : path),
    [state],
  );
};
