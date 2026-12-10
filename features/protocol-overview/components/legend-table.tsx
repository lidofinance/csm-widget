import {
  ProgressBarLegendMark,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRoot,
  TableRow,
  VisuallyHidden,
} from '@lidofinance/lido-app-ui';
import {
  FC,
  ReactNode,
  RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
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
  /** The table's name, read as its caption */
  'aria-label': string;
};

/** True while the element's content is wider than the element */
const useIsOverflowing = (ref: RefObject<HTMLElement | null>) => {
  const [isOverflowing, setIsOverflowing] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const check = () =>
      setIsOverflowing(element.scrollWidth > element.clientWidth);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return isOverflowing;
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

/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be keyboard-focusable */
export const LegendTable: FC<LegendTableProps> = ({
  nameHeader,
  valueHeaders,
  rows,
  'aria-label': label,
}) => {
  const captionId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  // A tab stop only when there is something to scroll to
  const isOverflowing = useIsOverflowing(wrapperRef);

  return (
    <div
      ref={wrapperRef}
      className={styles.tableWrapper}
      role="region"
      tabIndex={isOverflowing ? 0 : undefined}
      aria-labelledby={captionId}
    >
      <TableRoot variant="dense">
        <caption id={captionId}>
          <VisuallyHidden>{label}</VisuallyHidden>
        </caption>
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
};
/* eslint-enable jsx-a11y/no-noninteractive-tabindex */
