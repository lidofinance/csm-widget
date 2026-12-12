import { expect } from 'tests/shared/helpers/expect';
import { TOKENS } from '@lidofinance/lido-csm-sdk';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { test } from '../../../test.fixture';
import { formatEther } from 'viem';
import { CLAIM_OPTION } from 'tests/shared/consts/claim.const';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

const BOND_EXCESS_ETH = '2';

test.describe(
  ...suite({
    epic: EPIC.bondRewards,
    feature: 'Claim',
    story: 'Only excess bond',
  }),
  () => {
    let snapshotId: string;
    let noId: number;

    test.beforeAll(async ({ csmSDK, forkActionService, widgetService }) => {
      snapshotId = await csmSDK.evmSnapshot();

      await test.step('Set up: add excess bond (no rewards)', async () => {
        await widgetService.bondRewardsPage.claim.open();
        noId = await widgetService.extractNodeOperatorId();
        await forkActionService.addBond(noId, BOND_EXCESS_ETH);
      });

      await widgetService.bondRewardsPage.claim.open();
    });

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test('Should auto-select "Excess Bond" and disable other options', async ({
      widgetService,
    }) => {
      const { claim } = widgetService.bondRewardsPage;

      await test.step('"Excess Bond" is enabled and auto-selected', async () => {
        await expect(claim.getClaimOption(CLAIM_OPTION.BOND_TO_RA)).toBeEnabled(
          { timeout: PAGE_WAIT_TIMEOUT },
        );
        await expect(
          claim.getClaimOption(CLAIM_OPTION.BOND_TO_RA),
        ).toBeSelected();
        await expect(
          claim.getClaimOptionDescription(CLAIM_OPTION.BOND_TO_RA),
        ).toHaveText(
          'Claim only Excess Bond. Rewards remain unclaimed to Rewards Address.',
        );
      });

      await test.step('"Claim All" is disabled and unchecked', async () => {
        await expect(
          claim.getClaimOption(CLAIM_OPTION.ALL_TO_RA),
        ).toBeDisabled();
        await expect(
          claim.getClaimOption(CLAIM_OPTION.ALL_TO_RA),
        ).not.toBeSelected();
        await expect(
          claim.getClaimOptionDescription(CLAIM_OPTION.ALL_TO_RA),
        ).toHaveText('Claim both Excess Bond and Rewards to Rewards Address');
      });

      await test.step('"Rewards to Bond" is disabled and unchecked', async () => {
        await expect(
          claim.getClaimOption(CLAIM_OPTION.REWARDS_TO_BOND),
        ).toBeDisabled();
        await expect(
          claim.getClaimOption(CLAIM_OPTION.REWARDS_TO_BOND),
        ).not.toBeSelected();
        await expect(
          claim.getClaimOptionDescription(CLAIM_OPTION.REWARDS_TO_BOND),
        ).toHaveText(
          'Move all rewards to the bond. Best for uploading more keys.',
        );
      });
    });

    test('Should show correct stETH and "Rewards Address to receive" when "Excess Bond" selected', async ({
      widgetService,
      csmSDK,
    }) => {
      const { claim } = widgetService.bondRewardsPage;
      const bondBalance = await csmSDK.operator.getBondBalance(BigInt(noId));
      const expected = parseFloat(formatEther(bondBalance.delta));

      await test.step('"Excess Bond" is checked by default', async () => {
        await expect(
          claim.getClaimOption(CLAIM_OPTION.BOND_TO_RA),
        ).toBeSelected();
      });

      await test.step('stETH token card shows correct SDK amount', async () => {
        const tokenText = await claim.getBalanceByToken(TOKENS.steth);
        // UI truncates to 4 decimal places; stETH share conversion may shift the 4th decimal by ±1 unit
        expect(Math.abs(parseFloat(tokenText) - expected)).toBeLessThan(0.0002);
      });

      await test.step('Max fills amount and enables claim button', async () => {
        await claim.maxBtn.click();
        await expect(claim.claimButton).toBeEnabled({
          timeout: PAGE_WAIT_TIMEOUT,
        });
      });

      await test.step('"Rewards Address to receive" row shows correct SDK amount', async () => {
        await expect(claim.claimBondFormInfoTitle).toBeVisible();
        await expect(claim.claimBondFormInfoTitle).toContainText(
          'Rewards Address to receive',
        );
        const infoText = await claim.claimBondFormInfoTitle
          .getByTestId('tokenAmount')
          .textContent();
        expect(Math.abs(parseFloat(infoText ?? '0') - expected)).toBeLessThan(
          0.0002,
        );
      });
    });
  },
);
