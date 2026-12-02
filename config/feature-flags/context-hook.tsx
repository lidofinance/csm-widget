import { useCallback, useMemo } from 'react';

import { useLocalStorage } from 'shared/hooks/use-local-storage';
import { FeatureFlagsType } from './types';
import { qaToolsEnabled } from '../qa-tools';
import { getFeatureFlagsDefault } from './utils';

const STORAGE_FEATURE_FLAGS = 'lido-feature-flags';

const FEATURE_FLAGS_DEFAULT = getFeatureFlagsDefault();

export type FeatureFlagsContextType = FeatureFlagsType & {
  setFeatureFlag: (featureFlag: keyof FeatureFlagsType, value: boolean) => void;
};

export const useFeatureFlagsContext = (): FeatureFlagsContextType => {
  const [stored, setStored] = useLocalStorage(
    qaToolsEnabled ? STORAGE_FEATURE_FLAGS : undefined,
    FEATURE_FLAGS_DEFAULT,
  );

  const setFeatureFlag = useCallback(
    (featureFlag: keyof FeatureFlagsType, value: boolean) => {
      if (!qaToolsEnabled) return;
      setStored((prev) => ({ ...prev, [featureFlag]: value }));
    },
    [setStored],
  );

  return useMemo(
    () => ({ ...FEATURE_FLAGS_DEFAULT, ...stored, setFeatureFlag }),
    [stored, setFeatureFlag],
  );
};
