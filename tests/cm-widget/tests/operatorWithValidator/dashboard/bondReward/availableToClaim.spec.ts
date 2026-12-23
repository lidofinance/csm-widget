/* eslint-disable no-irregular-whitespace */
import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { USD_AMOUNT_REGEX } from '../../../../../shared/consts/regexp.const';
import { qase } from 'playwright-qase-reporter/playwright';
import {
  getAvailableToClaim,
  getTotalShare,
  toUiAmount,
} from 'tests/shared/helpers/bond';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Available to claim',
  }),
  () => {
    let snapshotId: string;
    let noId: number;

    test.beforeAll(async ({ cmSDK, forkActionService, widgetService }) => {
      snapshotId = await cmSDK.evmSnapshot();

      await test.step('Set up: add excess bond and report rewards', async () => {
        await widgetService.dashboardPage.open();
        noId = await widgetService.extractNodeOperatorId();
        await forkActionService.addBond(noId, '2');
        await forkActionService.reportRewards();
      });
    });

    test.beforeEach(async ({ widgetService }) => {
      await widgetService.dashboardPage.open();
    });

    test.afterAll(async ({ cmSDK }) => {
      if (snapshotId) await cmSDK.evmRevert(snapshotId);
    });
    test(
      qase(131, 'Should correctly display the balance'),
      async ({ widgetService, cmSDK }) => {
        const availableToClaim =
          widgetService.dashboardPage.bondRewards.availableToClaim;

        const nodeOperatorId = BigInt(noId);

        const expected =
          await test.step('Calculate claimable amount from contracts', async () => {
            const [bond, rewards, feeSplits] = await Promise.all([
              cmSDK.operator.getBondBalance(nodeOperatorId),
              cmSDK.rewards.getRewards(nodeOperatorId),
              cmSDK.operator.getFeeSplits(nodeOperatorId),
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
      qase(132, 'Tooltip verification for "Available to claim" field'),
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
