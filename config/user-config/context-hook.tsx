import { useCallback, useMemo } from 'react';

import { qaToolsEnabled } from '../qa-tools';
import {
  STORAGE_USER_CONFIG,
  DEFAULT_SAVED_USER_CONFIG as DEFAULT_STATE,
  SavedUserConfig,
} from './saved-config';
import { useLocalStorage } from 'shared/hooks/use-local-storage';

export type UserConfigContextType = {
  savedUserConfig: SavedUserConfig;
  setSavedUserConfig: (config: SavedUserConfig) => void;
  resetSavedUserConfig: () => void;
};

export const useUserConfigContext = (): UserConfigContextType => {
  const [stored, setStored] = useLocalStorage(
    qaToolsEnabled ? STORAGE_USER_CONFIG : undefined,
    DEFAULT_STATE,
  );

  const savedUserConfig = useMemo(
    () => ({ ...DEFAULT_STATE, ...stored }),
    [stored],
  );

  const resetSavedUserConfig = useCallback(() => {
    setStored(DEFAULT_STATE);
  }, [setStored]);

  return useMemo(
    () => ({
      savedUserConfig,
      setSavedUserConfig: setStored,
      resetSavedUserConfig,
    }),
    [savedUserConfig, setStored, resetSavedUserConfig],
  );
};
