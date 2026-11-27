import { useQueryFeatureFlags } from 'config/feature-flags';
import { FC } from 'react';
import { useReferrerCapture } from 'shared/hooks';

export const AppEffects: FC = () => {
  useQueryFeatureFlags();
  useReferrerCapture();
  return null;
};
