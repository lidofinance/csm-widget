import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { USD_AMOUNT_REGEX } from 'tests/shared/consts/regexp.const';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Bond balance',
  }),
  async () => {
    test.beforeEach(async ({ widgetService }) => {
      await widgetService.dashboardPage.open();
    });

    test(
      qase(135, 'Should correctly display the balance'),
      async ({ widgetService, csmSDK }) => {
        const bondBalance = widgetService.dashboardPage.bondRewards.bondBalance;

        const nodeOperatorId = await widgetService.extractNodeOperatorId();

        const bondSummary = await csmSDK.getBondSummary(nodeOperatorId);
        const rewards = await csmSDK.getRewards(nodeOperatorId);

        await test.step('Verify card title and link', async () => {
          await expect(bondBalance.block).toContainText('Your balance, stETH');
          await expect(bondBalance.sectionHeaderLink).toHaveText(
            'Bond & Rewards',
          );
          await expect(bondBalance.sectionHeaderLink).toHaveAttribute(
            'href',
            '/bond',
          );
        });

        await test.step('Verify "Your balance" stETH value', async () => {
          await expect(bondBalance.commonBalance).toHaveText(
            String(Number(bondSummary.current.toCut(4))),
          );
          await expect(bondBalance.usdPrice).toHaveText(USD_AMOUNT_REGEX);
        });

        await test.step('Verify "Required bond" stETH value', async () => {
          await expect(bondBalance.requiredBondBalance).toHaveText(
            `${bondSummary.required} stETH`,
          );
        });

        await test.step('Verify "Excess bond" stETH value', async () => {
          await expect(bondBalance.excessBondBalance).toHaveText(
            `${Number(bondSummary.excess.toCut(4))} stETH`,
          );
        });

        await test.step('Verify "Rewards" stETH value', async () => {
          await expect(bondBalance.rewardsBalance).toHaveText(
            `${Number(rewards.available.toCut(4))} stETH`,
          );
        });
      },
    );

    test(
      qase(141, 'Tooltip verification for "Your balance" field'),
      async ({ widgetService }) => {
        const bondBalance = widgetService.dashboardPage.bondRewards.bondBalance;

        const tooltip = await widgetService.dashboardPage.openTooltip(
          bondBalance.tooltipIcon,
        );
        await expect(tooltip).toHaveText(
          'Total bond currently held for the Node Operator',
        );
      },
    );
  },
);
