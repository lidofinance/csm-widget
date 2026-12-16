import { useOperatorKey } from 'modules/surveys-sdk';
import { useDappStatus } from 'modules/web3';
import { useCallback, useRef } from 'react';
import { useLocalStorage } from 'shared/hooks/use-local-storage';
import { toStoredDraft, type StoredSlot } from '../utils/init-draft';
import type { SlotDraft } from '../utils/rotation';

export const useInitDraftKey = () => {
  const op = useOperatorKey();
  const { address } = useDappStatus();
  return op && address
    ? `idvtc-members-init-${op}-${address.toLowerCase()}`
    : undefined;
};

export const useInitDraftPersist = (key: string) => {
  const [stored, setStored] = useLocalStorage<StoredSlot[] | null>(key, null);
  const stoppedRef = useRef(false);

  const save = useCallback(
    (slots: SlotDraft[]) => {
      if (stoppedRef.current) return;
      setStored(toStoredDraft(slots));
    },
    [setStored],
  );

  const clear = useCallback(() => {
    // block any pending write so the cleared state sticks
    stoppedRef.current = true;
    setStored(null);
  }, [setStored]);

  return { stored, save, clear } as const;
};
