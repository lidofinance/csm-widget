import { useEffect } from 'react';
import { useSearchParams } from 'shared/hooks/use-search-params';
import { isTruthy } from 'utils';
import { useFeatureFlags } from './hooks';
import {
  DISABLE_DEPOSIT_DATA_SIGNATURE_VALIDATION,
  DISABLE_DEPOSIT_DATA_VALIDATION,
  DISABLE_ICS_PROOF_VALIDATION,
  FeatureFlagsType,
  ICS_APPLY_FORM,
  SURVEYS_SETUP_ENABLED,
} from './types';

// TODO: remove functionality to enable feature-flags via query params
const FEATURE_FLAG_QUERY_MAPPING: Record<string, keyof FeatureFlagsType> = {
  'ics-apply': ICS_APPLY_FORM,
  'survey-setup': SURVEYS_SETUP_ENABLED,
  'disable-deposit-validation': DISABLE_DEPOSIT_DATA_VALIDATION,
  'disable-ics-proof-validation': DISABLE_ICS_PROOF_VALIDATION,
  'disable-deposit-signature-validation':
    DISABLE_DEPOSIT_DATA_SIGNATURE_VALIDATION,
};

export const useQueryFeatureFlags = () => {
  const featureFlags = useFeatureFlags();
  const query = useSearchParams();

  useEffect(() => {
    if (!query || !featureFlags) return;

    Object.entries(FEATURE_FLAG_QUERY_MAPPING).forEach(
      ([queryParam, flagName]) => {
        const queryValue = query.get(queryParam);

        if (queryValue !== null) {
          const shouldEnable = isTruthy(queryValue);
          const currentValue = featureFlags[flagName];

          if (shouldEnable !== currentValue) {
            featureFlags.setFeatureFlag(flagName, shouldEnable);
          }
        }
      },
    );
  }, [query, featureFlags]);
};
