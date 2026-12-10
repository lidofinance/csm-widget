import {
  Button,
  Card,
  IconCloudDownload,
  IconSearch,
  Input,
  Skeleton,
  toast,
  Typography,
  type TableSort,
} from '@lidofinance/lido-app-ui';
import { SuperappErrorBanner } from 'features/protocol-overview/components';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { PaginationNav } from 'shared/components/pagination-nav';
import { downloadBlob } from 'utils/download-blob';
import { SuperappApiError } from 'modules/superapp-api';
import { columnsFor } from './columns';
import {
  CheckboxFilter,
  IssuesFilterControl,
  StrikesFilterControl,
} from './components/filters';
import {
  defaultOperatorsQuery,
  MODULE_FILTER_OPTIONS,
  PAGE_SIZES,
  TYPE_FILTER_OPTIONS,
} from './consts';
import { useDebouncedValue } from './hooks/use-debounced-value';
import { useOperators } from './hooks/use-operators';
import { useOperatorsSource } from './operators-source';
import s from './operators.module.css';
import {
  isOperatorsSortKey,
  type OperatorRow,
  type OperatorsPage,
  type OperatorsQuery,
  type OperatorsTab,
} from './types';
import { DataTable, tableStatus } from 'shared/components/data-table';

const SEARCH_DEBOUNCE_MS = 300;
/** Height of one operator row (avatar and two text lines), for the loading skeleton */
const ROW_HEIGHT = 77;

const rowKey = (row: OperatorRow) => `${row.module}-${row.operatorIndex}`;

/** One module tab: toolbar, table and pagination (Figma 1859:38450) */
export const OperatorsTable: FC<{ tab: OperatorsTab }> = ({ tab }) => {
  const source = useOperatorsSource();
  const [query, setQuery] = useState<OperatorsQuery>(() =>
    defaultOperatorsQuery(tab),
  );
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);
  const [isExporting, setIsExporting] = useState(false);

  // A filter, search or sort change starts from the first page
  const update = useCallback(
    (patch: Partial<OperatorsQuery>) =>
      setQuery((current) => ({ ...current, page: 1, ...patch })),
    [],
  );

  useEffect(
    () =>
      setQuery((current) =>
        current.search === search ? current : { ...current, page: 1, search },
      ),
    [search],
  );

  const {
    data,
    isPending,
    error,
    dataUpdatedAt,
    isRefetching,
    isPlaceholderData,
    refetch,
  } = useOperators(query);

  // A failed request for new filters keeps the last rows on screen, marked
  // stale, with the banner; react-query drops placeholder data on error
  const [lastPage, setLastPage] = useState<OperatorsPage>();
  useEffect(() => {
    if (data) setLastPage(data);
  }, [data]);
  const shown = data ?? (error ? lastPage : undefined);
  const isStale = isPlaceholderData || (!data && Boolean(shown));

  const pageCount = Math.max(
    1,
    Math.ceil((shown?.total ?? 0) / query.pageSize),
  );
  // The total can shrink under the current page (new data, other filters)
  useEffect(() => {
    if (data && query.page > pageCount) {
      setQuery((current) => ({ ...current, page: pageCount }));
    }
  }, [data, query.page, pageCount]);
  const sort: TableSort | undefined = query.sort ?? undefined;

  const handleSort = useCallback(
    (next: TableSort) => {
      if (isOperatorsSortKey(next.key)) {
        update({ sort: { key: next.key, direction: next.direction } });
      }
    },
    [update],
  );

  const columns = useMemo(
    () => columnsFor(tab, { supportsStrikes: source.supportsStrikes }),
    [tab, source.supportsStrikes],
  );

  const exportCsv = useCallback(async () => {
    setIsExporting(true);
    try {
      const file = await source.exportCsv(query);
      downloadBlob(`operators-${tab}.csv`, file);
    } catch (exportError) {
      console.warn('Operators CSV export failed', exportError);
      toast(
        exportError instanceof SuperappApiError && exportError.status === 413
          ? 'Too many operators for one file. Narrow the filters and try again.'
          : 'CSV export failed. Try again in a moment.',
      );
    } finally {
      setIsExporting(false);
    }
  }, [source, query, tab]);

  const emptyState = useMemo(() => {
    if (isPending) {
      // As tall as the page of rows it stands for, so nothing moves on load
      return (
        <Skeleton
          variant="block"
          style={{ height: query.pageSize * ROW_HEIGHT }}
        />
      );
    }
    if (error && !shown) {
      return (
        <Typography variant="body" color="secondary">
          Operators are temporarily unavailable
        </Typography>
      );
    }
    return (
      <Typography variant="body" color="secondary">
        No operators match the filters
      </Typography>
    );
  }, [isPending, error, shown, query.pageSize]);

  const status = tableStatus({
    isLoading: isPending || isPlaceholderData,
    total: shown?.total ?? null,
    page: Math.min(query.page, pageCount),
    pageSize: query.pageSize,
    sort,
    columns,
    noun: 'operators',
  });

  const toolbar = (
    <div className={s.toolbar}>
      <search className={s.filters}>
        <Input
          className={s.search}
          size="small"
          type="search"
          // Names, 0x addresses and ids: no autocorrect or capitalisation
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="none"
          autoComplete="off"
          icon={<IconSearch />}
          placeholder="Search"
          aria-label="Search operators by name, address or ID"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          dataTestId={{ root: 'operatorsSearch' }}
        />
        {tab === 'all' && (
          <CheckboxFilter
            placeholder="Module"
            title="Module"
            options={MODULE_FILTER_OPTIONS}
            applied={query.modules}
            onApply={(modules) => update({ modules })}
            dataTestId="operatorsModuleFilter"
          />
        )}
        {tab === 'csm' && (
          <>
            <CheckboxFilter
              placeholder="Module / Type"
              title="Module / Type"
              options={TYPE_FILTER_OPTIONS}
              applied={query.types}
              onApply={(types) => update({ types })}
              dataTestId="operatorsTypeFilter"
            />
            {/* No strikes source in the API v1 */}
            {source.supportsStrikes && (
              <StrikesFilterControl
                applied={query.strikes}
                onApply={(strikes) => update({ strikes })}
              />
            )}
          </>
        )}
        <IssuesFilterControl
          applied={query.issues}
          onApply={(issues) => update({ issues })}
        />
      </search>
      <Button
        size="small"
        variant="outline"
        iconLeft={<IconCloudDownload />}
        loading={isExporting}
        disabled={!shown || shown.total === 0}
        onClick={() => void exportCsv()}
        dataTestId={{ root: 'operatorsCsv' }}
      >
        CSV
      </Button>
    </div>
  );

  return (
    <>
      <SuperappErrorBanner
        error={error}
        hasData={dataUpdatedAt > 0 || Boolean(lastPage)}
        isRetrying={isRefetching}
        onRetry={refetch}
      />
      <Card padding={0} clip align="stretch">
        <DataTable
          label="Node operators"
          status={status}
          className={isStale ? s.stale : undefined}
          minWidth={880}
          columns={columns}
          rows={shown?.rows ?? []}
          rowKey={rowKey}
          sort={sort}
          onSortChange={handleSort}
          toolbar={toolbar}
          emptyState={emptyState}
          footer={
            <PaginationNav
              label="Operators pages"
              page={Math.min(query.page, pageCount)}
              pageCount={pageCount}
              onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
              pageSize={query.pageSize}
              pageSizeOptions={PAGE_SIZES}
              onPageSizeChange={(pageSize) => update({ pageSize })}
            />
          }
          dataTestId={{ root: 'operatorsTable' }}
        />
      </Card>
    </>
  );
};
