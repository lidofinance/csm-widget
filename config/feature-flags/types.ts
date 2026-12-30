export const ICS_APPLY_FORM = 'icsApplyForm';
export const SURVEYS_SETUP_ENABLED = 'surveysSetupEnabled';
export const SEED_DEPOSIT_BANNERS = 'seedDepositBanners';
export const DISABLE_DEPOSIT_DATA_VALIDATION = 'disableDepositDataValidation';
export const DISABLE_ICS_PROOF_VALIDATION = 'disableIcsProofValidation';
export const DISABLE_DEPOSIT_DATA_SIGNATURE_VALIDATION =
  'disableDepositDataSignatureValidation';

export const EMULATE_MODULE_PAUSE = 'emulateModulePause';

export type FeatureFlagsType = {
  [ICS_APPLY_FORM]: boolean;
  [SURVEYS_SETUP_ENABLED]: boolean;
  [SEED_DEPOSIT_BANNERS]: boolean;
  [DISABLE_DEPOSIT_DATA_VALIDATION]: boolean;
  [DISABLE_ICS_PROOF_VALIDATION]: boolean;
  [DISABLE_DEPOSIT_DATA_SIGNATURE_VALIDATION]: boolean;
  [EMULATE_MODULE_PAUSE]: boolean;
};
