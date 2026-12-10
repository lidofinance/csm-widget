import {
  Table,
  VisuallyHidden,
  type TableProps,
} from '@lidofinance/lido-app-ui';
import { ReactElement, useId } from 'react';
import { LiveStatus } from '../live-status';

type DataTableProps<Row> = Omit<TableProps<Row>, 'aria-label'> & {
  /** The table's accessible name */
  label: string;
  /**
   * Read out after the rows change, e.g. "Sorted by Active, descending.
   * 1–10 of 342 operators". Empty says nothing.
   */
  status?: string;
};

/**
 * lido-app-ui `Table` with an accessible name and a status message. The
 * library spreads extra props onto its outer `<div>` (2.2.0), so an
 * `aria-label` there names nothing; a labelled region carries the name until
 * the library forwards it (or takes a caption).
 */
export const DataTable = <Row,>({
  label,
  status = '',
  ...props
}: DataTableProps<Row>): ReactElement => {
  const labelId = useId();
  return (
    <div role="region" aria-labelledby={labelId}>
      <VisuallyHidden id={labelId}>{label}</VisuallyHidden>
      <Table<Row> {...props} />
      <LiveStatus message={status} />
    </div>
  );
};
