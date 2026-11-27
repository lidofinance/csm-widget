import { useEffect } from 'react';

const PENDING_WARN_MS = 5000;

/** Dev-only warning when `active` stays true for 5s; `describe` runs lazily at fire time */
export const usePendingWarning = (
  active: boolean,
  label: string,
  describe: () => string[],
) => {
  useEffect(() => {
    if (!active || process.env.NODE_ENV === 'production') return;
    const timer = setTimeout(() => {
      console.warn(
        `${label} pending for ${PENDING_WARN_MS / 1000}s on flags: ${describe().join(', ') || 'unknown'}`,
      );
    }, PENDING_WARN_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, label]);
};
