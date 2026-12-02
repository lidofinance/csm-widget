import { useEffect } from 'react';

const scrollToHash = () => {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id) document.getElementById(id)?.scrollIntoView();
};

// The SPA shell renders after mount, so the browser's own hash scroll finds no target
export const useScrollToHash = (isReady: boolean) => {
  useEffect(() => {
    if (isReady) scrollToHash();
  }, [isReady]);

  useEffect(() => {
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);
};
