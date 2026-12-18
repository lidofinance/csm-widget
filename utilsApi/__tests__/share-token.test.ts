import type {
  OperatorStats,
  WrappedFile,
} from 'features/wrapped-2026/data/types';
import {
  buildShareToken,
  buildTokenMap,
  getShareToken,
  resolveShareToken,
} from '../wrapped-2026/share-token';

const OP = { activeDays: 1 } as OperatorStats;
const FILE = {
  operators: { CSM: { '5': OP, '6': OP }, CSM_02: { '5': OP } },
} as unknown as WrappedFile;

describe('share token', () => {
  it('is deterministic, 16 url-safe chars', () => {
    const token = buildShareToken('s', 'CSM', '5');
    expect(token).toBe(buildShareToken('s', 'CSM', '5'));
    expect(token).toMatch(/^[A-Za-z0-9_-]{16}$/);
  });

  it('differs by secret, module and id', () => {
    const token = buildShareToken('s', 'CSM', '5');
    expect(buildShareToken('other', 'CSM', '5')).not.toBe(token);
    expect(buildShareToken('s', 'CSM_02', '5')).not.toBe(token);
    expect(buildShareToken('s', 'CSM', '6')).not.toBe(token);
  });

  it('maps every operator back to module and id', () => {
    const map = buildTokenMap(FILE, 's');
    expect(map.size).toBe(3);
    expect(map.get(buildShareToken('s', 'CSM_02', '5'))).toEqual({
      module: 'CSM_02',
      id: '5',
    });
  });

  it('resolves valid tokens only', () => {
    const token = buildShareToken('s', 'CSM', '6');
    expect(resolveShareToken(FILE, 's', token)).toEqual({
      module: 'CSM',
      id: '6',
    });
    expect(resolveShareToken(FILE, 's', 'A'.repeat(16))).toBeNull();
    expect(resolveShareToken(FILE, 'other', token)).toBeNull();
    expect(resolveShareToken(FILE, undefined, token)).toBeNull();
    expect(resolveShareToken(FILE, 's', `${token}x`)).toBeNull();
    expect(resolveShareToken(FILE, 's', '../../etc/passwd')).toBeNull();
    expect(resolveShareToken(FILE, 's', ['a'])).toBeNull();
  });

  it('getShareToken is null for unknown operators or missing secret', () => {
    expect(getShareToken(FILE, 's', 'CSM', '5')).toBe(
      buildShareToken('s', 'CSM', '5'),
    );
    expect(getShareToken(FILE, 's', 'CSM', '99')).toBeNull();
    expect(getShareToken(FILE, undefined, 'CSM', '5')).toBeNull();
  });
});
