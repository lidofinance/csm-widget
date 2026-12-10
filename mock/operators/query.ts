import { TAB_MODULES } from 'features/operators/consts';
import type {
  OperatorRow,
  OperatorsPage,
  OperatorsQuery,
  OperatorsSortKey,
} from 'features/operators/types';
import { OVERVIEW_MODULE_KEYS } from 'features/protocol-overview/types';
import { typeFilterOf } from './dataset';

// What GET /v1/operators is expected to do server-side, over a local list

const matchesSearch = (row: OperatorRow, search: string) => {
  const term = search.trim().toLowerCase();
  if (!term) return true;
  return (
    row.name.toLowerCase().includes(term) ||
    row.rewardAddress.toLowerCase().startsWith(term) ||
    String(row.operatorIndex) === term
  );
};

const matchesIssues = (row: OperatorRow, issues: OperatorsQuery['issues']) => {
  if (issues.mode === 'all') return true;
  // Rows whose keys are not checked yet match neither "none" nor "any"
  const counts = row.issues;
  if (counts === null) return false;
  if (issues.mode === 'none') return counts.total === 0;
  return issues.types.some((type) =>
    type === 'invalid_keys' ? counts.invalidKeys > 0 : counts.duplicateKeys > 0,
  );
};

const matches = (row: OperatorRow, query: OperatorsQuery) => {
  if (!TAB_MODULES[query.tab].includes(row.module)) return false;
  if (query.modules.length > 0 && !query.modules.includes(row.module)) {
    return false;
  }
  const type = typeFilterOf(row);
  if (query.types.length > 0 && (!type || !query.types.includes(type))) {
    return false;
  }
  if (query.strikes === 'none' && (row.strikes ?? 0) > 0) return false;
  if (query.strikes === 'any' && (row.strikes ?? 0) === 0) return false;
  return matchesIssues(row, query.issues) && matchesSearch(row, query.search);
};

const TYPE_ORDER = ['0x01', '0x01-ics', '0x01-idvtc', '0x02'];

const sortValue = (
  row: OperatorRow,
  key: OperatorsSortKey,
): string | number => {
  switch (key) {
    case 'name':
      return row.name.toLowerCase();
    case 'module':
      return OVERVIEW_MODULE_KEYS.indexOf(row.module);
    case 'type': {
      const type = typeFilterOf(row);
      return type ? TYPE_ORDER.indexOf(type) : -1;
    }
    case 'activeStake':
      return row.active.eth;
    case 'depositableStake':
      return row.depositable.eth;
    case 'exitedStake':
      return row.exited.eth;
    case 'strikes':
      return row.strikes ?? -1;
    case 'issues':
      return row.issues?.total ?? -1;
  }
};

const compare = (a: string | number, b: string | number) =>
  typeof a === 'string' && typeof b === 'string'
    ? a.localeCompare(b)
    : Number(a) - Number(b);

export const queryOperators = (
  rows: OperatorRow[],
  query: OperatorsQuery,
): OperatorsPage => {
  const filtered = rows.filter((row) => matches(row, query));
  const { sort } = query;
  const sorted = sort
    ? [...filtered].sort((a, b) => {
        const order = compare(sortValue(a, sort.key), sortValue(b, sort.key));
        return sort.direction === 'asc' ? order : -order;
      })
    : filtered;
  const start = (query.page - 1) * query.pageSize;
  return {
    rows: sorted.slice(start, start + query.pageSize),
    total: filtered.length,
  };
};
