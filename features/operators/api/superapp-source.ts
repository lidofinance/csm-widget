import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import type { DisplayOperatorType } from 'consts';
import {
  assertSuperappChain,
  getModuleId,
  getOperators,
  getOperatorsCsv,
  getOverviewModuleKey,
  toNumber,
  weiToEth,
  type ApiOperatorRow,
  type ApiOperatorType,
} from 'modules/superapp-api';
import { TAB_MODULES } from '../consts';
import type {
  OperatorRow,
  OperatorsPage,
  OperatorsQuery,
  OperatorsSource,
} from '../types';

/** The tags a row shows per API type: the base CSM tag plus the special one */
const TYPE_TAGS: Record<ApiOperatorType, DisplayOperatorType[]> = {
  CSM_DEF: [OPERATOR_TYPE.CSM_DEF],
  CSM_LEA: [OPERATOR_TYPE.CSM_DEF, OPERATOR_TYPE.CSM_LEA],
  CSM_ICS: [OPERATOR_TYPE.CSM_DEF, OPERATOR_TYPE.CSM_ICS],
  CSM_IDVTC: [OPERATOR_TYPE.CSM_DEF, OPERATOR_TYPE.CSM_IDVTC],
  CSM2_DEF: [OPERATOR_TYPE.CSM2_DEF],
};

/**
 * Module ids to ask for: the tab's modules, narrowed by the Module filter.
 * Always explicit, so modules the UI does not show (Sandbox on Hoodi) stay
 * out of the rows and the total.
 */
const moduleIdsOf = (chainId: number, query: OperatorsQuery) => {
  const tabModules = TAB_MODULES[query.tab];
  const picked =
    query.modules.length > 0
      ? tabModules.filter((key) => query.modules.includes(key))
      : tabModules;
  return picked.flatMap((key) => {
    const id = getModuleId(chainId, key);
    return id === undefined ? [] : [id];
  });
};

/** The page query as `GET /v1/operators` parameters; null when no module matches */
export const toOperatorsParams = (
  chainId: number,
  query: OperatorsQuery,
): URLSearchParams | null => {
  const moduleIds = moduleIdsOf(chainId, query);
  if (moduleIds.length === 0) return null;

  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
  });
  moduleIds.forEach((id) => params.append('moduleId', String(id)));
  if (query.tab === 'csm') {
    query.types.forEach((type) => params.append('type', type));
  }
  if (query.issues.mode === 'none') params.set('issues', 'none');
  if (query.issues.mode === 'any') {
    query.issues.types.forEach((type) => params.append('issueType', type));
  }
  const search = query.search.trim();
  if (search) params.set('search', search);
  if (query.sort) {
    params.set('sort', query.sort.key);
    params.set('order', query.sort.direction);
  }
  return params;
};

const amountOf = (keys: string, wei: string) => ({
  keys: toNumber(keys),
  eth: weiToEth(wei),
});

/** A row the UI can show; null for a module it has no key for */
export const fromApiRow = (
  chainId: number,
  row: ApiOperatorRow,
): OperatorRow | null => {
  const moduleKey = getOverviewModuleKey(chainId, row.moduleId);
  if (!moduleKey) return null;
  return {
    module: moduleKey,
    moduleId: row.moduleId,
    operatorIndex: Number(row.operatorIndex),
    name: row.name,
    rewardAddress: row.rewardAddress,
    types: row.type ? (TYPE_TAGS[row.type] ?? []) : [],
    active: amountOf(row.activeKeys, row.activeStake),
    depositable: amountOf(row.depositableKeys, row.depositableStake),
    exited: amountOf(row.exitedKeys, row.exitedStake),
    strikes: row.strikes,
    issues: row.issues,
  };
};

const EMPTY_PAGE: OperatorsPage = { rows: [], total: 0 };

/**
 * Module ids are per chain: a backend on another chain would put its rows on
 * the wrong modules. Checked once per page load; a failed check is retried
 * on the next request.
 */
const chainChecks = new Map<number, Promise<void>>();
const checkChain = (chainId: number) => {
  let check = chainChecks.get(chainId);
  if (!check) {
    check = assertSuperappChain(chainId).catch((error: unknown) => {
      chainChecks.delete(chainId);
      throw error;
    });
    chainChecks.set(chainId, check);
  }
  return check;
};

/** The production source: node-operators-superapp-backend `GET /v1/operators` */
export const createSuperappOperatorsSource = (
  chainId: number,
): OperatorsSource => ({
  list: async (query) => {
    const params = toOperatorsParams(chainId, query);
    if (!params) return EMPTY_PAGE;
    const [, page] = await Promise.all([
      checkChain(chainId),
      getOperators(params),
    ]);
    return {
      rows: page.data.flatMap((row) => fromApiRow(chainId, row) ?? []),
      total: page.total,
    };
  },
  exportCsv: async (query) => {
    const params = toOperatorsParams(chainId, query);
    if (!params) return new Blob([''], { type: 'text/csv' });
    await checkChain(chainId);
    return getOperatorsCsv(params);
  },
  supportsStrikes: false,
});
