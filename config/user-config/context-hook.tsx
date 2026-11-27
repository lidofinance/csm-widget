import { useMemo, useState, useCallback } from 'react';

import { qaToolsEnabled } from '../qa-tools';
import { getUserConfigDefault } from './utils';
import { UserConfigDefaultType } from './types';
import {
  STORAGE_USER_CONFIG,
  DEFAULT_SAVED_USER_CONFIG as DEFAULT_STATE,
  SavedUserConfig,
} from './saved-config';
import { useLocalStorage } from 'shared/hooks/use-local-storage';

export type UserConfigContextType = UserConfigDefaultType & {
  savedUserConfig: SavedUserConfig;
  setSavedUserConfig: (config: SavedUserConfig) => void;
  resetSavedUserConfig: () => void;
};

export const useUserConfigContext = () => {
  const [restoredSettings, setLocalStorage] = useLocalStorage(
    qaToolsEnabled ? STORAGE_USER_CONFIG : undefined,
    DEFAULT_STATE,
  );

  const [savedUserConfig, setSavedUserConfig] = useState<SavedUserConfig>({
    ...DEFAULT_STATE,
    ...restoredSettings,
  });

  const setSavedConfigAndRemember = useCallback(
    (config: SavedUserConfig) => {
      setLocalStorage(config);
      setSavedUserConfig(config);
    },
    [setLocalStorage],
  );

  const resetSavedUserConfig = useCallback(() => {
    setLocalStorage(DEFAULT_STATE);
    setSavedUserConfig(DEFAULT_STATE);
  }, [setLocalStorage]);

  return useMemo(() => {
    const userConfigDefault = getUserConfigDefault();

    return {
      ...userConfigDefault,
      savedUserConfig,
      setSavedUserConfig: setSavedConfigAndRemember,
      resetSavedUserConfig,
    };
  }, [savedUserConfig, setSavedConfigAndRemember, resetSavedUserConfig]);
};
