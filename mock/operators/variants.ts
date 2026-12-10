import { SuperappApiError } from 'modules/superapp-api';
import { CSV_MAX_ROWS } from 'features/operators/consts';
import type {
  OperatorRow,
  OperatorsQuery,
  OperatorsSource,
} from 'features/operators/types';
import { CSV_HEADERS, toCsvRows } from 'features/operators/utils/operators-csv';
import { toCsv } from 'utils/export-csv';
import { MOCK_OPERATORS } from './dataset';
import { queryOperators } from './query';

export type OperatorsVariant = 'default' | 'loading' | 'empty' | 'error';

export const OPERATORS_VARIANTS: OperatorsVariant[] = [
  'default',
  'loading',
  'empty',
  'error',
];

export const parseOperatorsVariant = (value: unknown): OperatorsVariant =>
  OPERATORS_VARIANTS.find((variant) => variant === value) ?? 'default';

const LATENCY_MS = 300;

const delay = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), LATENCY_MS));

const failure = () => new SuperappApiError('/v1/operators', 503, null);

/** A mock source over a local list: the same filters, CSV built in the browser */
const listSource = (operators: OperatorRow[]): OperatorsSource => ({
  list: (query) => delay(queryOperators(operators, query)),
  exportCsv: (query: OperatorsQuery) => {
    const all = queryOperators(operators, {
      ...query,
      page: 1,
      pageSize: CSV_MAX_ROWS,
    });
    return delay(
      new Blob([toCsv(toCsvRows(all.rows), CSV_HEADERS)], {
        type: 'text/csv;charset=utf-8;',
      }),
    );
  },
  supportsStrikes: true,
});

export const OPERATORS_SOURCES: Record<OperatorsVariant, OperatorsSource> = {
  default: listSource(MOCK_OPERATORS),
  loading: {
    list: () => new Promise(() => {}),
    exportCsv: () => new Promise(() => {}),
    supportsStrikes: true,
  },
  empty: listSource([]),
  error: {
    list: () => Promise.reject(failure()),
    exportCsv: () => Promise.reject(failure()),
    supportsStrikes: true,
  },
};
