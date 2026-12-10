// The Operators page contract. It follows `GET /v1/operators` (atlas:
// node-operators-superapp-backend ADRs 0001–0004); the production page reads
// the API, the test stand a mock source.

import type { DisplayOperatorType } from 'consts';
import type { OverviewModuleKey } from 'features/protocol-overview/types';

/** Module tabs of the page; CSM covers both CSM and CSM 0x02 */
export type OperatorsTab = 'all' | 'curated-v1' | 'curated-v2' | 'csm' | 'sdvt';

/** Values of the "Module / Type" filter on the CSM tab */
export type OperatorTypeFilter = '0x01' | '0x01-ics' | '0x01-idvtc' | '0x02';

/** Issues are invalid and duplicate keys, as in the legacy widget */
export type IssueType = 'invalid_keys' | 'duplicate_keys';

export type IssuesFilter =
  { mode: 'all' } | { mode: 'none' } | { mode: 'any'; types: IssueType[] };

export type StrikesFilter = 'all' | 'none' | 'any';

export const OPERATORS_SORT_KEYS = [
  'name',
  'module',
  'type',
  'activeStake',
  'depositableStake',
  'exitedStake',
  'strikes',
  'issues',
] as const;

export type OperatorsSortKey = (typeof OPERATORS_SORT_KEYS)[number];

export const isOperatorsSortKey = (key: string): key is OperatorsSortKey =>
  (OPERATORS_SORT_KEYS as readonly string[]).includes(key);

export type OperatorsQuery = {
  tab: OperatorsTab;
  search: string;
  /** All modules tab: modules to show; empty means all */
  modules: OverviewModuleKey[];
  /** CSM tab: operator types to show; empty means all */
  types: OperatorTypeFilter[];
  issues: IssuesFilter;
  /** CSM tab only */
  strikes: StrikesFilter;
  sort: { key: OperatorsSortKey; direction: 'asc' | 'desc' } | null;
  /** 1-based */
  page: number;
  pageSize: number;
};

export type KeysAmount = { keys: number; eth: number };

export type OperatorRow = {
  module: OverviewModuleKey;
  /** StakingRouter module id, for the operator page link */
  moduleId: number;
  operatorIndex: number;
  name: string;
  rewardAddress: string;
  /** CSM family: the tags to show, e.g. 0x01 + ICS; empty elsewhere */
  types: DisplayOperatorType[];
  active: KeysAmount;
  depositable: KeysAmount;
  /** ETH = keys × 32 */
  exited: KeysAmount;
  /** CSM family only; null elsewhere and wherever the source has no strikes */
  strikes: number | null;
  /** null when the keys index does not cover the module yet; 0 is a real "no issues" */
  issues: { invalidKeys: number; duplicateKeys: number; total: number } | null;
};

export type OperatorsPage = {
  rows: OperatorRow[];
  /** Rows matching the filters, over all pages */
  total: number;
};

/** Where the page reads operators from: the API, or a mock on the test stand */
export type OperatorsSource = {
  list: (query: OperatorsQuery) => Promise<OperatorsPage>;
  /** The filtered and sorted set as a CSV file, without pagination */
  exportCsv: (query: OperatorsQuery) => Promise<Blob>;
  /** Strikes filter and sort; the API has no strikes source in v1 */
  supportsStrikes: boolean;
};
