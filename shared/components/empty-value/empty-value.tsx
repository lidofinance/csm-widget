import { VisuallyHidden } from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import { NO_VALUE } from 'utils/formatters';

/**
 * Why a value is missing:
 * - `unavailable` — the request failed;
 * - `not-available-yet` — the API has no source for it yet;
 * - `not-applicable` — the value does not exist here by design (e.g. no bond
 *   in Curated v1).
 */
export type EmptyValueReason =
  'unavailable' | 'not-available-yet' | 'not-applicable';

export const EMPTY_VALUE_LABELS: Record<EmptyValueReason, string> = {
  unavailable: 'Data unavailable',
  'not-available-yet': 'Not available yet',
  'not-applicable': 'Not applicable',
};

type EmptyValueProps = {
  reason: EmptyValueReason;
  /** Text for assistive technology; defaults by `reason` */
  label?: string;
  /** What is shown; "—" by default, e.g. "n/a" where the design asks for it */
  display?: ReactNode;
};

/**
 * A missing value: a visible mark hidden from screen readers, and a reason
 * they read instead of "dash".
 */
export const EmptyValue: FC<EmptyValueProps> = ({
  reason,
  label = EMPTY_VALUE_LABELS[reason],
  display = NO_VALUE,
}) => (
  <span data-empty-value={reason}>
    <span aria-hidden>{display}</span>
    <VisuallyHidden>{label}</VisuallyHidden>
  </span>
);
