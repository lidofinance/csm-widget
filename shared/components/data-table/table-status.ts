import type { TableSort } from '@lidofinance/lido-app-ui';
import type { ReactNode } from 'react';
import { formatInteger } from 'utils/formatters';

type StatusInput = {
  isLoading: boolean;
  /** null when there is nothing loaded to describe (e.g. a failed first load) */
  total: number | null;
  page: number;
  pageSize: number;
  sort: TableSort | undefined;
  columns: readonly { key: string; header: ReactNode }[];
  /** "operators", "rankings", … */
  noun: string;
  /** Said when there are no rows; "No {noun} match the filters" by default */
  emptyMessage?: string;
};

const DIRECTION = { asc: 'ascending', desc: 'descending' } as const;

/**
 * One status message for a paged table after a sort, filter or page change,
 * e.g. "Sorted by Active, descending. 11–20 of 342 operators".
 */
export const tableStatus = ({
  isLoading,
  total,
  page,
  pageSize,
  sort,
  columns,
  noun,
  emptyMessage = `No ${noun} match the filters`,
}: StatusInput): string => {
  if (isLoading) return `Loading ${noun}`;
  if (total === null) return '';
  if (total === 0) return emptyMessage;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const range = `${formatInteger(from)}–${formatInteger(to)} of ${formatInteger(total)} ${noun}`;
  if (!sort) return range;
  const header = columns.find((column) => column.key === sort.key)?.header;
  return typeof header === 'string'
    ? `Sorted by ${header}, ${DIRECTION[sort.direction]}. ${range}`
    : range;
};
