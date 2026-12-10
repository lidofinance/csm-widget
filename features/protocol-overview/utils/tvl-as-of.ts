import { formatDate } from 'utils';

/**
 * "As of …" for figures from the daily accounting oracle report; undefined
 * when the report time is unknown, so the caption is left out.
 */
export const tvlAsOfLabel = (timestamp: number | null | undefined) =>
  timestamp
    ? `As of ${formatDate(timestamp, 'd MMM yyyy, h:mm a')}`
    : undefined;
