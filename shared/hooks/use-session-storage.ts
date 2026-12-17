import { Dispatch, SetStateAction } from 'react';
import { noopValue } from 'utils/serialize-bigint';
import { useStorage } from './use-storage';

export const useSessionStorage = <T>(
  key: string | undefined,
  initialValue: T,
  readTransform: (value: any) => T = noopValue,
): [storedValue: T, setValue: Dispatch<SetStateAction<T>>] =>
  useStorage('sessionStorage', key, initialValue, readTransform);
