import { VisuallyHidden } from '@lidofinance/lido-app-ui';
import { FC } from 'react';

/**
 * A polite status message for screen readers. Keep it mounted and change
 * `message`: a live region added together with its text is often not read.
 * An empty message says nothing.
 */
export const LiveStatus: FC<{ message: string }> = ({ message }) => (
  <VisuallyHidden role="status" aria-live="polite" aria-atomic>
    {message}
  </VisuallyHidden>
);
