import {
  CurveRef,
  getCurveRefByOperatorType,
  getOperatorTypeByCurveId,
  OPERATOR_TYPE,
} from '@lidofinance/lido-csm-sdk';
import { config } from 'config';
import { getCurveMetadata, getDisplayOperatorType } from 'consts';
import { useCallback, useMemo } from 'react';

export const useModuleOperatorTypeGetter = () => {
  return useCallback(
    (curve: CurveRef | undefined) =>
      getOperatorTypeByCurveId(config.defaultChain, curve),
    [],
  );
};

export const useCurveMetadataGetter = () => {
  return useCallback(
    (curve: CurveRef | undefined) =>
      getCurveMetadata(config.defaultChain, curve),
    [],
  );
};

export const useModuleOperatorType = (curve: CurveRef | undefined) =>
  useModuleOperatorTypeGetter()(curve);

// Display variant: unmapped-but-defined curves classify as CUSTOM_CURVE.
// Use the strict useModuleOperatorType for logic branches.
export const useDisplayOperatorType = (curve: CurveRef | undefined) =>
  getDisplayOperatorType(config.defaultChain, curve);

export const useCurveMetadata = (curve: CurveRef | undefined) =>
  useCurveMetadataGetter()(curve);

/** The type's own curve on the default chain; `undefined` while the gate is not deployed there. */
export const useOperatorTypeCurve = <T extends OPERATOR_TYPE>(
  type: T | undefined,
) => {
  return useMemo(
    () =>
      type ? getCurveRefByOperatorType(config.defaultChain, type) : undefined,
    [type],
  );
};
