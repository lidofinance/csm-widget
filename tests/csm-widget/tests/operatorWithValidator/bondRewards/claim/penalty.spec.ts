import { expect } from 'tests/shared/helpers/expect';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { test } from '../../../test.fixture';
import { formatEther } from 'viem';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

const BOND_EXCESS_ETH = '2';

import { CLAIM_OPTION } from 'tests/shared/consts/claim.const';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';

test.describe(
  ...suite({
    epic: EPIC.bondRewards,
    feature: 'Claim',
    story: 'Penalty',
  }),
  () => {
    let snapshotId: string;

    test.beforeAll(async ({ csmSDK, forkActionService, widgetService }) => {
      snapshotId = await csmSDK.evmSnapshot();

      await test.step('Set up: add excess bond, report rewards, lock all excess', async () => {
        await widgetService.bondRewardsPage.claim.open();
        const noId = await widgetService.extractNodeOperatorId();
        await forkActionService.addBond(noId, BOND_EXCESS_ETH);
        await forkActionService.reportRewards();
        // lock exactly all excess without settling — BOND_TO_RA becomes disabled
        const bondBalance = await csmSDK.operator.getBondBalance(BigInt(noId));
        await forkActionService.reportPenalty(
          noId,
          formatEther(bondBalance.delta),
        );
      });

      await widgetService.bondRewardsPage.claim.open();
    });

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test('Should show locked bond row on "Excess bond" card', async ({
      widgetService,
    }) => {
      const { claim } = widgetService.bondRewardsPage;

      await test.step('Bond balance card is visible with "Excess bond" title (not insufficient)', async () => {
        await expect(claim.bondBalanceCard).toBeVisible({
          timeout: PAGE_WAIT_TIMEOUT,
        });
        await expect(claim.bondBalanceCard).toContainText('Excess bond');
      });

      await test.step('Locked bond row is visible with "Locked:" label and ETH amount', async () => {
        await expect(claim.lockedBondRow).toBeVisible();
        await expect(claim.lockedBondRow).toContainText('Locked:');
        await expect(claim.lockedBondRow).toContainText('ETH');
      });
    });

    test('Should show penalty tooltip on locked bond row', async ({
      widgetService,
    }) => {
      const { claim } = widgetService.bondRewardsPage;

      await test.step('Tooltip appears on hover', async () => {
        await claim.lockedBondRowInfoIcon.hover();
        await expect(claim.tooltipWrapper).toBeVisible({
          timeout: PAGE_WAIT_TIMEOUT,
        });
      });

      await test.step('Tooltip describes penalty and refers to Locked Bond tab', async () => {
        await expect(claim.tooltipWrapper).toContainText(
          'Penalties have been applied to your Node Operator because of an MEV stealing event reported by a dedicated committee. If it is not covered, the corresponding amount of your bond may be burned. See details on the Compensate locked bond page.',
        );
      });
    });

    test('Should disable "Excess Bond" option when all excess locked', async ({
      widgetService,
    }) => {
      const { claim } = widgetService.bondRewardsPage;

      await test.step('"Claim All" option is enabled, checked by default, description reads "Claim both Excess Bond and Rewards"', async () => {
        await expect(claim.getClaimOption(CLAIM_OPTION.ALL_TO_RA)).toBeEnabled({
          timeout: PAGE_WAIT_TIMEOUT,
        });
        await expect(
          claim.getClaimOption(CLAIM_OPTION.ALL_TO_RA),
        ).toBeSelected();
        await expect(
          claim.getClaimOptionDescription(CLAIM_OPTION.ALL_TO_RA),
        ).toHaveText('Claim both Excess Bond and Rewards to Rewards Address');
      });

      await test.step('"Excess Bond" option is disabled and not checked', async () => {
        await expect(
          claim.getClaimOption(CLAIM_OPTION.BOND_TO_RA),
        ).toBeDisabled();
        await expect(
          claim.getClaimOption(CLAIM_OPTION.BOND_TO_RA),
        ).not.toBeSelected();
        await expect(
          claim.getClaimOptionDescription(CLAIM_OPTION.BOND_TO_RA),
        ).toHaveText(
          'Claim only Excess Bond. Rewards remain unclaimed to Rewards Address.',
        );
      });

      await test.step('"Rewards to Bond" option is enabled, not checked, description reads "Move all rewards to the bond"', async () => {
        await expect(
          claim.getClaimOption(CLAIM_OPTION.REWARDS_TO_BOND),
        ).toBeEnabled();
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
  },
);
