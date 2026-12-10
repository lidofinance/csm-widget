import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import type { ApiOperatorRow } from 'modules/superapp-api';
import { defaultOperatorsQuery } from '../consts';
import type { OperatorsQuery } from '../types';
import { fromApiRow, toOperatorsParams } from './superapp-source';

const HOODI = 560048;

const query = (patch: Partial<OperatorsQuery> = {}): OperatorsQuery => ({
  ...defaultOperatorsQuery('all'),
  ...patch,
});

const all = (params: URLSearchParams | null, name: string) =>
  params?.getAll(name);

describe('toOperatorsParams', () => {
  it('asks for every module the tab shows, never the rest (Sandbox)', () => {
    const params = toOperatorsParams(HOODI, query());
    expect(all(params, 'moduleId')).toEqual(['1', '5', '4', '6', '2']);
    expect(params?.get('page')).toBe('1');
    expect(params?.get('pageSize')).toBe('10');
    expect(params?.has('issues')).toBe(false);
    expect(params?.has('sort')).toBe(false);
  });

  it('narrows the modules by the Module filter', () => {
    expect(
      all(
        toOperatorsParams(HOODI, query({ modules: ['csm', 'sdvt'] })),
        'moduleId',
      ),
    ).toEqual(['4', '2']);
  });

  it('maps the CSM tab types, issues, search and sort', () => {
    const params = toOperatorsParams(HOODI, {
      ...defaultOperatorsQuery('csm'),
      types: ['0x01', '0x01-ics'],
      issues: { mode: 'any', types: ['invalid_keys', 'duplicate_keys'] },
      search: '  0xabc ',
      sort: { key: 'activeStake', direction: 'desc' },
      page: 3,
    });
    expect(all(params, 'moduleId')).toEqual(['4', '6']);
    expect(all(params, 'type')).toEqual(['0x01', '0x01-ics']);
    expect(all(params, 'issueType')).toEqual([
      'invalid_keys',
      'duplicate_keys',
    ]);
    expect(params?.get('search')).toBe('0xabc');
    expect(params?.get('sort')).toBe('activeStake');
    expect(params?.get('order')).toBe('desc');
    expect(params?.get('page')).toBe('3');
  });

  it('sends issues=none and ignores types outside the CSM tab', () => {
    const params = toOperatorsParams(
      HOODI,
      query({ issues: { mode: 'none' }, types: ['0x02'] }),
    );
    expect(params?.get('issues')).toBe('none');
    expect(params?.has('type')).toBe(false);
  });

  it('is null when no module of the filter exists on the chain', () => {
    expect(toOperatorsParams(1234, query())).toBeNull();
  });
});

const apiRow = (patch: Partial<ApiOperatorRow> = {}): ApiOperatorRow => ({
  moduleId: 4,
  operatorIndex: '39',
  name: 'CSM Operator 39',
  rewardAddress: '0x9752C52197520708CE64776D3336a24e701F980e',
  managerAddress: '0x9752C52197520708CE64776D3336a24e701F980e',
  type: 'CSM_ICS',
  activeKeys: '3',
  activeStake: '96000000000000000000',
  depositableKeys: '0',
  depositableStake: '0',
  exitedKeys: '1',
  exitedStake: '32000000000000000000',
  strikes: null,
  issues: { invalidKeys: 0, duplicateKeys: 1, total: 1 },
  ...patch,
});

describe('fromApiRow', () => {
  it('maps amounts, the module key and the type tags', () => {
    expect(fromApiRow(HOODI, apiRow())).toEqual({
      module: 'csm',
      moduleId: 4,
      operatorIndex: 39,
      name: 'CSM Operator 39',
      rewardAddress: '0x9752C52197520708CE64776D3336a24e701F980e',
      types: [OPERATOR_TYPE.CSM_DEF, OPERATOR_TYPE.CSM_ICS],
      active: { keys: 3, eth: 96 },
      depositable: { keys: 0, eth: 0 },
      exited: { keys: 1, eth: 32 },
      strikes: null,
      issues: { invalidKeys: 0, duplicateKeys: 1, total: 1 },
    });
  });

  it('keeps an unchecked module as null issues, not zero', () => {
    expect(fromApiRow(HOODI, apiRow({ issues: null }))?.issues).toBeNull();
  });

  it('shows no tags without a type', () => {
    expect(
      fromApiRow(HOODI, apiRow({ moduleId: 1, type: null }))?.types,
    ).toEqual([]);
  });

  it('drops a row of a module the UI does not show', () => {
    expect(fromApiRow(HOODI, apiRow({ moduleId: 3 }))).toBeNull();
  });
});
