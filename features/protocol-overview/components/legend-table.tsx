import {
  ProgressBarLegendMark,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRoot,
  TableRow,
} from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import styles from '../overview.module.css';

export type LegendTableRow = {
  key: string;
  name: ReactNode;
  color?: string;
  values: ReactNode[];
  children?: LegendTableRow[];
};

type LegendTableProps = {
  nameHeader: string;
  valueHeaders: string[];
  rows: LegendTableRow[];
  'aria-label'?: string;
};

// Local version of the planned lido-app-ui DistributionTable
const renderRow = (row: LegendTableRow, nested: boolean): ReactNode[] => [
  <TableRow key={row.key}>
    <TableCell>
      <span
        className={
          nested
            ? `${styles.legendName} ${styles.nestedName}`
            : styles.legendName
        }
      >
        {row.color && <ProgressBarLegendMark color={row.color} />}
        {row.name}
      </span>
    </TableCell>
    {row.values.map((value, index) => (
      <TableCell key={index} align="right">
        {value}
      </TableCell>
    ))}
  </TableRow>,
  ...(row.children ?? []).flatMap((child) => renderRow(child, true)),
];

/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- the scroll wrapper must be keyboard-focusable so the table can be scrolled without a mouse */
export const LegendTable: FC<LegendTableProps> = ({
  nameHeader,
  valueHeaders,
  rows,
  'aria-label': ariaLabel,
}) => (
  <div
    className={styles.tableWrapper}
    role="region"
    tabIndex={0}
    aria-label={ariaLabel}
  >
    <TableRoot variant="dense">
      <TableHead>
        <TableRow>
          <TableHeaderCell>{nameHeader}</TableHeaderCell>
          {valueHeaders.map((header) => (
            <TableHeaderCell key={header} align="right">
              {header}
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>{rows.flatMap((row) => renderRow(row, false))}</TableBody>
    </TableRoot>
  </div>
);
/* eslint-enable jsx-a11y/no-noninteractive-tabindex */
