import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import type {
  IssueType,
  OperatorTypeFilter,
  OperatorsQuery,
  OperatorsTab,
} from './types';

export const OPERATORS_TABS: { value: OperatorsTab; label: string }[] = [
  { value: 'all', label: 'All modules' },
  { value: 'curated-v1', label: 'CMv1' },
  { value: 'curated-v2', label: 'CMv2' },
  { value: 'csm', label: 'CSM' },
  { value: 'sdvt', label: 'SimpleDVT' },
];

/** Modules each tab lists */
export const TAB_MODULES: Record<OperatorsTab, OverviewModuleKey[]> = {
  all: ['curated-v1', 'curated-v2', 'csm', 'csm-0x02', 'sdvt'],
  'curated-v1': ['curated-v1'],
  'curated-v2': ['curated-v2'],
  csm: ['csm', 'csm-0x02'],
  sdvt: ['sdvt'],
};

export const CMV2_VIEWS = [
  { value: 'stake', label: 'Stake' },
  { value: 'allocation', label: 'Allocation' },
  { value: 'rating', label: 'Rating' },
] as const;

export type Cmv2View = (typeof CMV2_VIEWS)[number]['value'];

export const MODULE_FILTER_OPTIONS: {
  value: OverviewModuleKey;
  label: string;
}[] = [
  { value: 'curated-v1', label: 'CMv1' },
  { value: 'curated-v2', label: 'CMv2' },
  { value: 'csm', label: 'CSM' },
  { value: 'csm-0x02', label: 'CSM 0x02' },
  { value: 'sdvt', label: 'SimpleDVT' },
];

export const TYPE_FILTER_OPTIONS: {
  value: OperatorTypeFilter;
  label: string;
}[] = [
  { value: '0x01', label: '0x01' },
  { value: '0x01-ics', label: '0x01 ICS' },
  { value: '0x01-idvtc', label: '0x01 IDVTC' },
  { value: '0x02', label: '0x02' },
];

/** The tags a row of each type shows */
export const TYPE_TAGS = {
  '0x01': [OPERATOR_TYPE.CSM_DEF],
  '0x01-ics': [OPERATOR_TYPE.CSM_DEF, OPERATOR_TYPE.CSM_ICS],
  '0x01-idvtc': [OPERATOR_TYPE.CSM_DEF, OPERATOR_TYPE.CSM_IDVTC],
  '0x02': [OPERATOR_TYPE.CSM2_DEF],
} as const satisfies Record<OperatorTypeFilter, readonly OPERATOR_TYPE[]>;

export const ISSUE_TYPE_OPTIONS: { value: IssueType; label: string }[] = [
  { value: 'invalid_keys', label: 'Invalid keys' },
  { value: 'duplicate_keys', label: 'Duplicate keys' },
];

export const PAGE_SIZES = [10, 25, 50];

/** Rows a CSV export may take: one request, no pagination */
export const CSV_MAX_ROWS = 10_000;

export const defaultOperatorsQuery = (tab: OperatorsTab): OperatorsQuery => ({
  tab,
  search: '',
  modules: [],
  types: [],
  issues: { mode: 'all' },
  strikes: 'all',
  sort: null,
  page: 1,
  pageSize: PAGE_SIZES[0],
});
