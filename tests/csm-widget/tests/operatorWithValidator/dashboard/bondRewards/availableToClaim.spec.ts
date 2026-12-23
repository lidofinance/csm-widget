import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { USD_AMOUNT_REGEX } from 'tests/shared/consts/regexp.const';
import {
  getAvailableToClaim,
  getTotalShare,
  toUiAmount,
} from 'tests/shared/helpers/bond';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Available to claim',
  }),
  async () => {
    let snapshotId: string;

    test.beforeAll(async ({ csmSDK, forkActionService, widgetService }) => {
      snapshotId = await csmSDK.evmSnapshot();

      await test.step('Set up: report rewards', async () => {
        await widgetService.dashboardPage.open();
        await forkActionService.reportRewards();
      });
    });

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test.beforeEach(async ({ widgetService }) => {
      await widgetService.dashboardPage.open();
    });

    test(
      qase(134, 'Should correctly display the balance'),
      async ({ widgetService, csmSDK }) => {
        const availableToClaim =
          widgetService.dashboardPage.bondRewards.availableToClaim;

        const nodeOperatorId = BigInt(
          await widgetService.extractNodeOperatorId(),
        );

        const expected =
          await test.step('Calculate claimable amount from contracts', async () => {
            const [bond, rewards, feeSplits] = await Promise.all([
              csmSDK.operator.getBondBalance(nodeOperatorId),
              csmSDK.rewards.getRewards(nodeOperatorId),
              csmSDK.operator.getFeeSplits(nodeOperatorId),
            ]);
            return getAvailableToClaim(
              bond,
              rewards.available,
              getTotalShare(feeSplits),
            );
          });

        await test.step('Verify card title and link', async () => {
          await expect(availableToClaim.block).toContainText(
            'Available to claim, stETH',
          );
          await expect(availableToClaim.sectionHeaderLink).toHaveText('Claim');
          await expect(availableToClaim.sectionHeaderLink).toHaveAttribute(
            'href',
            '/bond/claim',
          );
        });

        await test.step('Verify total claimable amount', async () => {
          await expect(availableToClaim.commonBalance).toHaveText(
            toUiAmount(expected),
          );
          await expect(availableToClaim.usdPrice).toHaveText(USD_AMOUNT_REGEX);
        });
      },
    );

    test(
      qase(183, 'Tooltip verification for "Available to claim" field'),
      async ({ widgetService }) => {
        const availableToClaim =
          widgetService.dashboardPage.bondRewards.availableToClaim;

        const tooltip = await widgetService.dashboardPage.openTooltip(
          availableToClaim.tooltipIcon,
        );
        await expect(tooltip).toHaveText(
          'The amount you can claim now, including rewards and excess bond',
        );
      },
    );
  },
);
