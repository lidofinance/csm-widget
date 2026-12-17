import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { noopValue, serializeBigInt } from 'utils/serialize-bigint';

type StorageName = 'localStorage' | 'sessionStorage';

const SYNC_EVENTS: Record<StorageName, string> = {
  localStorage: 'local-storage',
  sessionStorage: 'session-storage',
};

/** Removes the key and notifies same-tab `useStorage` subscribers. */
export const removeStorageItem = (storageName: StorageName, key: string) => {
  try {
    window[storageName].removeItem(key);
    window.dispatchEvent(new Event(SYNC_EVENTS[storageName]));
  } catch (error) {
    console.warn(`Error removing ${storageName} key "${key}"`);
  }
};

const readRaw = (storageName: StorageName, key: string) => {
  try {
    return window[storageName].getItem(key);
  } catch (error) {
    return null;
  }
};

export const useStorage = <T>(
  storageName: StorageName,
  key: string | undefined,
  initialValue: T,
  readTransform: (value: any) => T = noopValue,
): [storedValue: T, setValue: Dispatch<SetStateAction<T>>] => {
  const eventName = SYNC_EVENTS[storageName];

  const parse = useCallback(
    (raw: string | null) => {
      try {
        return raw && raw !== 'undefined'
          ? readTransform(JSON.parse(raw))
          : initialValue;
      } catch (error) {
        console.warn(`Error reading ${storageName} key "${key}"`);
        return initialValue;
      }
    },
    [storageName, initialValue, key, readTransform],
  );

  const readValue = useCallback(
    () => (key === undefined ? initialValue : parse(readRaw(storageName, key))),
    [storageName, initialValue, key, parse],
  );

  const [stored, setStored] = useState(() => ({ key, value: readValue() }));

  const lastRawRef = useRef<{
    key: string;
    raw: string | null;
    read: unknown;
  }>();

  // A re-parsed object never compares equal, so skip when the raw string is unchanged.
  const sync = useCallback(
    (render = false) => {
      const raw = key === undefined ? null : readRaw(storageName, key);
      if (key !== undefined) {
        const last = lastRawRef.current;
        if (
          !render &&
          last?.key === key &&
          last.raw === raw &&
          last.read === readValue
        ) {
          return;
        }
        if (!render) lastRawRef.current = { key, raw, read: readValue };
      }
      setStored((current) => {
        const value = parse(raw);
        return current.key === key && Object.is(current.value, value)
          ? current
          : { key, value };
      });
    },
    [key, readValue, parse, storageName],
  );

  // A key change (wallet switch) must land in the same render: serving the previous
  // key's value even once lets consumers read — and overwrite — another account's entry.
  if (stored.key !== key) sync(true);
  const storedValue = stored.key === key ? stored.value : readValue();

  // Returns false when the value is already stored, so nothing needs to change.
  const saveToStorage = useCallback(
    (newValue: T) => {
      if (key === undefined) {
        return true;
      }
      try {
        const raw =
          newValue === initialValue
            ? null
            : JSON.stringify(newValue, serializeBigInt);
        const last = lastRawRef.current;
        if (last?.key === key && last.raw === raw) return false;
        if (raw === null) {
          window[storageName].removeItem(key);
        } else {
          window[storageName].setItem(key, raw);
        }
        lastRawRef.current = { key, raw, read: readValue };
        window.dispatchEvent(new Event(eventName));
      } catch (error) {
        console.warn(`Error setting ${storageName} key "${key}"`);
      }
      return true;
    },
    [storageName, eventName, initialValue, key, readValue],
  );

  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (value) => {
      // storage is the source of truth, so updaters chained in one tick see each other's writes
      const next = value instanceof Function ? value(readValue()) : value;
      if (saveToStorage(next)) setStored({ key, value: next });
    },
    [key, readValue, saveToStorage],
  );

  useEffect(() => {
    sync();
  }, [sync]);

  useEffect(() => {
    const onChange = () => sync();
    window.addEventListener('storage', onChange);
    window.addEventListener(eventName, onChange);
    return () => {
      window.removeEventListener('storage', onChange);
      window.removeEventListener(eventName, onChange);
    };
  }, [sync, eventName]);

  return [storedValue, setValue];
};
