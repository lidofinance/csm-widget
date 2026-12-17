import Router, { useRouter } from 'next/router';
import { MouseEvent, useCallback } from 'react';

const SHALLOW = { shallow: true, scroll: false } as const;

export const getAsPathHash = (asPath: string) => asPath.split('#')[1] ?? '';

export const stripHash = (path: string) => path.split('#')[0];

export const scrollToAnchor = (hash: string) => {
  if (!hash) return;
  document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
};

export const navigateInpageAnchor = (e: MouseEvent<HTMLAnchorElement>) => {
  const href = e.currentTarget.getAttribute('href');
  if (!href) return;
  const hash = getAsPathHash(href);
  e.preventDefault();
  scrollToAnchor(hash);
  // Shallow hash-only change; the smooth scroll above replaces Next's jump
  void Router.push(`${stripHash(Router.asPath)}#${hash}`, undefined, SHALLOW);
};

export const useInpageNavigation = () => {
  const router = useRouter();
  const { asPath } = router;
  const hashNav = getAsPathHash(asPath);

  const resetInpageAnchor = useCallback(() => {
    if (!asPath.includes('#')) return;
    void router.push(stripHash(asPath), undefined, SHALLOW);
  }, [router, asPath]);

  const resetSpecificAnchor = useCallback(
    (hash: string) => {
      if (hash === hashNav) resetInpageAnchor();
    },
    [hashNav, resetInpageAnchor],
  );

  return { hashNav, resetInpageAnchor, resetSpecificAnchor };
};
