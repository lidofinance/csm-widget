import { CHAINS } from '@lidofinance/lido-ethereum-sdk';
import { getConfig } from 'config/get-config';
import {
  FeatureFlagsType,
  ICS_APPLY_FORM,
  SURVEYS_SETUP_ENABLED,
  SEED_DEPOSIT_BANNERS,
  DISABLE_DEPOSIT_DATA_VALIDATION,
  DISABLE_ICS_PROOF_VALIDATION,
  DISABLE_DEPOSIT_DATA_SIGNATURE_VALIDATION,
  EMULATE_MODULE_PAUSE,
} from './types';

const { defaultChain } = getConfig();
const isMainnet = defaultChain === CHAINS.Mainnet;

export const getFeatureFlagsDefault = (): FeatureFlagsType => {
  return {
    [ICS_APPLY_FORM]: isMainnet,
    [SURVEYS_SETUP_ENABLED]: isMainnet,
    [SEED_DEPOSIT_BANNERS]: isMainnet,
    [DISABLE_DEPOSIT_DATA_VALIDATION]: false,
    [DISABLE_ICS_PROOF_VALIDATION]: false,
    [DISABLE_DEPOSIT_DATA_SIGNATURE_VALIDATION]: false,
    [EMULATE_MODULE_PAUSE]: false,
  };
};
