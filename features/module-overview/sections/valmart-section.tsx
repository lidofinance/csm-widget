import {
  RankCell,
  SegmentedControl,
  Skeleton,
  type TableColumn,
} from '@lidofinance/lido-app-ui';
import { DataTable, tableStatus } from 'shared/components/data-table';
import { PaginationNav } from 'shared/components/pagination-nav';
import {
  ComingSoon,
  DataUnavailable,
  OverviewSection,
} from 'features/protocol-overview/components';
import { FC, useCallback, useMemo, useState } from 'react';
import {
  formatCompact,
  formatPp,
  formatShare,
  formatSignedCompact,
  formatWeight,
  getDeltaTone,
} from 'utils/formatters';
import {
  MODULE_SECTION_IDS,
  VALMART_PAGE_SIZES,
  VALMART_PERIOD_LABELS,
} from '../consts';
import { useValMartRanking } from '../hooks/use-module-overview';
import styles from '../module-overview.module.css';
import { VALMART_PERIODS, type ValMartPeriod, type ValMartRow } from '../types';
import { getPageCount, paginate } from '../utils/paginate';

const PERIOD_ITEMS = VALMART_PERIODS.map((period) => ({
  value: period,
  label: VALMART_PERIOD_LABELS[period],
}));

const isPeriod = (value: string): value is ValMartPeriod =>
  (VALMART_PERIODS as readonly string[]).includes(value);

const Delta: FC<{ label: string }> = ({ label }) => (
  <span className={`${styles.delta} ${styles[getDeltaTone(label)]}`}>
    {label}
  </span>
);

const ValueWithDelta: FC<{ value: string; delta: string }> = ({
  value,
  delta,
}) => (
  <span>
    {value}
    <Delta label={delta} />
  </span>
);

// TODO: TSA / CSA tooltips — Figma has info icons without copy
const COLUMNS: TableColumn<ValMartRow>[] = [
  {
    key: 'rank',
    header: '#',
    width: 56,
    render: (row) => <RankCell rank={row.rank} change={row.rankChange} />,
  },
  {
    key: 'name',
    header: 'Operator Name',
    render: (row) => <span className={styles.operatorCell}>{row.name}</span>,
  },
  {
    key: 'id',
    header: 'ID',
    width: 80,
    render: (row) => (
      <span className={styles.mutedCell}>#{row.operatorId}</span>
    ),
  },
  {
    key: 'type',
    header: 'Type',
    width: 80,
    render: (row) => <span className={styles.mutedCell}>{row.type}</span>,
  },
  {
    key: 'weight',
    header: 'ValMart Weight',
    align: 'right',
    render: (row) => formatWeight(row.weight),
  },
  {
    key: 'share',
    header: 'Share',
    align: 'right',
    render: (row) => (
      <ValueWithDelta
        value={formatShare(row.share)}
        delta={formatPp(row.shareDelta)}
      />
    ),
  },
  {
    key: 'tsa',
    header: 'TSA, ETH',
    align: 'right',
    render: (row) => (
      <ValueWithDelta
        value={formatCompact(row.tsa)}
        delta={formatSignedCompact(row.tsaDelta)}
      />
    ),
  },
  {
    key: 'csa',
    header: 'CSA, ETH',
    align: 'right',
    render: (row) => (
      <ValueWithDelta
        value={formatCompact(row.csa)}
        delta={formatSignedCompact(row.csaDelta)}
      />
    ),
  },
];

const getRowKey = (row: ValMartRow) => String(row.operatorId);

export const ValMartSection: FC = () => {
  const [period, setPeriod] = useState<ValMartPeriod>('7d');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(VALMART_PAGE_SIZES[0]);
  const { data, isPending, isPlaceholderData } = useValMartRanking(period);

  const pageCount = getPageCount(data?.rows.length ?? 0, pageSize);
  const pageRows = useMemo(
    () => paginate(data?.rows ?? [], page, pageSize),
    [data, page, pageSize],
  );

  const handlePeriod = useCallback((value: string) => {
    if (!isPeriod(value)) return;
    setPeriod(value);
    setPage(1);
  }, []);

  const handlePageSize = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  return (
    <OverviewSection
      id={MODULE_SECTION_IDS.valmart}
      title="ValMart Node Operators Rankings"
      description="Active Node Operators and their current stake allocations"
      action={
        <SegmentedControl
          aria-label="Ranking period"
          items={PERIOD_ITEMS}
          value={period}
          onChange={handlePeriod}
        />
      }
    >
      {isPending ? (
        <Skeleton variant="block" style={{ height: 560 }} />
      ) : data === undefined ? (
        <DataUnavailable height={560} />
      ) : data === null ? (
        <ComingSoon height={560} />
      ) : (
        <DataTable
          label="ValMart node operators rankings"
          status={tableStatus({
            isLoading: isPlaceholderData,
            total: data.rows.length,
            page: Math.min(page, pageCount),
            pageSize,
            sort: undefined,
            columns: COLUMNS,
            noun: 'operators',
            emptyMessage: 'No operators yet',
          })}
          className={isPlaceholderData ? styles.stale : undefined}
          variant="dense"
          minWidth={880}
          columns={COLUMNS}
          rows={pageRows}
          rowKey={getRowKey}
          emptyState="No operators yet"
          footer={
            <PaginationNav
              label="ValMart rankings pages"
              className={styles.tableFooter}
              page={Math.min(page, pageCount)}
              pageCount={pageCount}
              onPageChange={setPage}
              pageSize={pageSize}
              pageSizeOptions={VALMART_PAGE_SIZES}
              onPageSizeChange={handlePageSize}
            />
          }
        />
      )}
    </OverviewSection>
  );
};
