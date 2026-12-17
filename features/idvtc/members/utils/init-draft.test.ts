import { fromStoredDraft, toStoredDraft } from './init-draft';
import { emptySlotDraft, MEMBERS_COUNT, type SlotDraft } from './rotation';

const empty = () => Array.from({ length: MEMBERS_COUNT }, emptySlotDraft);

describe('toStoredDraft', () => {
  it('returns null for an untouched draft', () => {
    expect(toStoredDraft(empty())).toBeNull();
  });

  it('drops the derived verified flag', () => {
    const slots: SlotDraft[] = empty();
    slots[1] = { newAddress: '0xa', signature: '0xs', verified: true };

    const stored = toStoredDraft(slots);

    expect(stored).toHaveLength(MEMBERS_COUNT);
    expect(stored?.[1]).not.toHaveProperty('verified');
    expect(stored?.[1]).toMatchObject({ newAddress: '0xa', signature: '0xs' });
  });
});

describe('fromStoredDraft', () => {
  it('restores slots as unverified', () => {
    const slots = toStoredDraft([
      { newAddress: '0xa', signature: '0xs', verified: true },
      ...empty().slice(1),
    ]);

    const restored = fromStoredDraft(slots);

    expect(restored[0]).toMatchObject({ newAddress: '0xa', verified: false });
    expect(restored).toHaveLength(MEMBERS_COUNT);
  });

  it.each([
    ['null', null],
    ['non-array', { a: 1 }],
    ['wrong slot count', [{ newAddress: '', signature: '' }]],
    [
      'wrong field type',
      Array.from({ length: MEMBERS_COUNT }, () => ({
        newAddress: 1,
        signature: '',
      })),
    ],
  ])('ignores a stale draft: %s', (_name, stored) => {
    expect(fromStoredDraft(stored)).toEqual(empty());
  });
});
