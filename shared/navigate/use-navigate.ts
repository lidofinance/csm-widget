import { PATH } from 'consts/urls';
import Router, { useRouter } from 'next/router';
import { useCallback } from 'react';
import { useCorrectPath } from './use-correct-path';
import { buildNavigateTarget } from './build-navigate-target';
import { useForwardedQuery } from './use-forwarded-query';
import { getAsPathHash } from './use-inpage-navigation';

export type NavigateOptions = { replace?: boolean };

export const useNavigate = (keepHash?: boolean) => {
  const { push, replace: replaceRoute } = useRouter();
  const correct = useCorrectPath();
  const forwarded = useForwardedQuery();

  return useCallback(
    (
      path: PATH,
      query?: Record<string, string>,
      { replace }: NavigateOptions = {},
    ) => {
      const target = buildNavigateTarget({
        path,
        corrected: correct(path),
        forwarded,
        query,
        hash: keepHash ? getAsPathHash(Router.asPath) : undefined,
      });
      return replace ? replaceRoute(target) : push(target);
    },
    [correct, forwarded, keepHash, push, replaceRoute],
  );
};
