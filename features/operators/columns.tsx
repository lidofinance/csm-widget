import type { TableColumn } from '@lidofinance/lido-app-ui';
import {
  AmountCell,
  CountCell,
  ModuleCell,
  OperatorCell,
  TypeCell,
} from './components/cells';
import type { OperatorRow, OperatorsSortKey, OperatorsTab } from './types';

type Column = TableColumn<OperatorRow> & { key: OperatorsSortKey };

const OPERATOR: Column = {
  key: 'name',
  header: 'Operator',
  sortable: true,
  render: (row) => <OperatorCell row={row} />,
};

const MODULE: Column = {
  key: 'module',
  header: 'Module',
  width: 120,
  sortable: true,
  render: (row) => <ModuleCell module={row.module} />,
};

const MODULE_TYPE: Column = {
  key: 'type',
  header: 'Module/Type',
  width: 150,
  sortable: true,
  render: (row) => <TypeCell row={row} />,
};

const amount = (
  key: OperatorsSortKey,
  header: string,
  pick: (row: OperatorRow) => OperatorRow['active'],
  width = 112,
): Column => ({
  key,
  header,
  align: 'right',
  width,
  sortable: true,
  render: (row) => <AmountCell amount={pick(row)} />,
});

const ACTIVE = amount('activeStake', 'Active, ETH', (row) => row.active);
const DEPOSITABLE = amount(
  'depositableStake',
  'Depositable, ETH',
  (row) => row.depositable,
  136,
);
const EXITED = amount('exitedStake', 'Exited, ETH', (row) => row.exited);

const STRIKES: Column = {
  key: 'strikes',
  header: 'Strikes',
  align: 'right',
  width: 100,
  sortable: true,
  render: (row) => (
    <CountCell value={row.strikes} emptyLabel="Strikes not available yet" />
  ),
};

const ISSUES: Column = {
  key: 'issues',
  header: 'Issues',
  align: 'right',
  width: 100,
  sortable: true,
  render: (row) => (
    <CountCell
      value={row.issues?.total ?? null}
      emptyLabel="Keys of this module are not checked yet"
    />
  ),
};

/** Columns per tab (Figma 1859:42925 all modules, 1859:38450 CSM) */
const COLUMNS_BY_TAB: Record<OperatorsTab, Column[]> = {
  all: [OPERATOR, MODULE, ACTIVE, DEPOSITABLE, EXITED, ISSUES],
  csm: [OPERATOR, MODULE_TYPE, ACTIVE, DEPOSITABLE, EXITED, STRIKES, ISSUES],
  'curated-v1': [OPERATOR, ACTIVE, DEPOSITABLE, EXITED, ISSUES],
  'curated-v2': [OPERATOR, ACTIVE, DEPOSITABLE, EXITED, ISSUES],
  sdvt: [OPERATOR, ACTIVE, DEPOSITABLE, EXITED, ISSUES],
};

/** The tab's columns; without a strikes source the column stays, unsorted */
export const columnsFor = (
  tab: OperatorsTab,
  { supportsStrikes }: { supportsStrikes: boolean },
): Column[] =>
  supportsStrikes
    ? COLUMNS_BY_TAB[tab]
    : COLUMNS_BY_TAB[tab].map((column) =>
        column.key === 'strikes' ? { ...column, sortable: false } : column,
      );
