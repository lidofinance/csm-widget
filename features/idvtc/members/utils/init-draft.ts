import { emptySlotDraft, MEMBERS_COUNT, type SlotDraft } from './rotation';

export type StoredSlot = Omit<SlotDraft, 'verified'>;

const isOptionalString = (v: unknown) =>
  v === undefined || typeof v === 'string';

const isStoredSlot = (v: unknown): v is StoredSlot => {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.newAddress === 'string' &&
    typeof s.signature === 'string' &&
    isOptionalString(s.discordHandle) &&
    isOptionalString(s.telegramUsername)
  );
};

const isEmptySlot = (s: SlotDraft) =>
  !s.newAddress && !s.signature && !s.discordHandle && !s.telegramUsername;

export const toStoredDraft = (slots: SlotDraft[]): StoredSlot[] | null =>
  slots.every(isEmptySlot)
    ? null
    : slots.map(({ verified: _verified, ...slot }) => slot);

export const fromStoredDraft = (stored: unknown): SlotDraft[] =>
  Array.isArray(stored) &&
  stored.length === MEMBERS_COUNT &&
  stored.every(isStoredSlot)
    ? stored.map((s) => ({ ...emptySlotDraft(), ...s }))
    : Array.from({ length: MEMBERS_COUNT }, emptySlotDraft);
