import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { CHAINS } from '@lidofinance/lido-ethereum-sdk';
import { getSdkModule } from './get-sdk-module';

describe('getSdkModule', () => {
  it('maps the CSM modules by chain', () => {
    expect(getSdkModule(CHAINS.Mainnet, 3)).toBe(MODULE_NAME.CSM);
    expect(getSdkModule(CHAINS.Hoodi, 4)).toBe(MODULE_NAME.CSM);
    expect(getSdkModule(CHAINS.Hoodi, 6)).toBe(MODULE_NAME.CSM_02);
  });

  it('has no page yet for other or unknown modules', () => {
    expect(getSdkModule(CHAINS.Hoodi, 1)).toBeUndefined();
    expect(getSdkModule(CHAINS.Hoodi, 5)).toBeUndefined();
    expect(getSdkModule(CHAINS.Hoodi, 99)).toBeUndefined();
  });
});
