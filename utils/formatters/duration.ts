import { plural } from '../plural';

import { formatInteger, NO_VALUE } from './number';

/** 22 → "22 hours", 1 → "1 hour", 18.33 → "18 hours" */
export const formatDuration = (value: number, unit: string): string => {
  if (!Number.isFinite(value)) return NO_VALUE;
  const rounded = Math.round(value);
  const unitLabel = plural({
    value: rounded,
    variants: [unit, `${unit}s`],
  });
  return `${formatInteger(rounded)} ${unitLabel}`;
};
