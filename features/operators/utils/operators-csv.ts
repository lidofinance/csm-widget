import { OVERVIEW_MODULES } from 'features/protocol-overview/consts';
import { OPERATOR_TYPE_METADATA } from 'consts';
import type { OperatorRow } from '../types';

/** CSV rows of the table: the visible columns plus the ids and the full address */
export const toCsvRows = (rows: OperatorRow[]) =>
  rows.map((row) => ({
    module: OVERVIEW_MODULES[row.module].shortName,
    moduleId: String(row.moduleId),
    operatorIndex: String(row.operatorIndex),
    name: row.name,
    rewardAddress: row.rewardAddress,
    type: row.types.map((type) => OPERATOR_TYPE_METADATA[type].short).join(' '),
    activeKeys: String(row.active.keys),
    activeEth: String(row.active.eth),
    depositableKeys: String(row.depositable.keys),
    depositableEth: String(row.depositable.eth),
    exitedKeys: String(row.exited.keys),
    exitedEth: String(row.exited.eth),
    strikes: row.strikes === null ? '' : String(row.strikes),
    invalidKeys: row.issues === null ? '' : String(row.issues.invalidKeys),
    duplicateKeys: row.issues === null ? '' : String(row.issues.duplicateKeys),
  }));

export const CSV_HEADERS: Record<
  keyof ReturnType<typeof toCsvRows>[number],
  string
> = {
  module: 'Module',
  moduleId: 'Module ID',
  operatorIndex: 'Operator ID',
  name: 'Operator',
  rewardAddress: 'Reward address',
  type: 'Type',
  activeKeys: 'Active keys',
  activeEth: 'Active, ETH',
  depositableKeys: 'Depositable keys',
  depositableEth: 'Depositable, ETH',
  exitedKeys: 'Exited keys',
  exitedEth: 'Exited, ETH',
  strikes: 'Strikes',
  invalidKeys: 'Invalid keys',
  duplicateKeys: 'Duplicate keys',
};
