import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { USD_AMOUNT_REGEX } from 'tests/shared/consts/regexp.const';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';
import {
  getSplittable,
  getTotalShare,
  toUiAmount,
} from 'tests/shared/helpers/bond';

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

        const nodeOperatorId = BigInt(
          await widgetService.extractNodeOperatorId(),
        );

        const { bond, rewards, splittable } =
          await test.step('Get bond, rewards and fee splits from contracts', async () => {
            const [bond, rewards, feeSplits] = await Promise.all([
              csmSDK.operator.getBondBalance(nodeOperatorId),
              csmSDK.rewards.getRewards(nodeOperatorId),
              csmSDK.operator.getFeeSplits(nodeOperatorId),
            ]);
            return {
              bond,
              rewards: rewards.available,
              splittable: getSplittable(
                rewards.available,
                getTotalShare(feeSplits),
              ),
            };
          });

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
            toUiAmount(bond.current),
          );
          await expect(bondBalance.usdPrice).toHaveText(USD_AMOUNT_REGEX);
        });

        await test.step('Verify "Required bond" row', async () => {
          const value = `${toUiAmount(bond.required)} stETH`;
          await expect(bondBalance.requiredBondBalance).toHaveText(value);
          await expect(bondBalance.block).toContainText(
            `Required bond: ${value}`,
          );
        });

        await test.step('Verify "Excess bond" / "Insufficient bond" row', async () => {
          const value = `${toUiAmount(bond.delta)} stETH`;
          const label = bond.isInsufficient
            ? 'Insufficient bond'
            : 'Excess bond';
          await expect(bondBalance.excessBondBalance).toHaveText(value);
          await expect(bondBalance.block).toContainText(`${label}: ${value}`);
        });

        await test.step('Verify "Rewards" row', async () => {
          const value = `${toUiAmount(rewards)} stETH`;
          await expect(bondBalance.rewardsBalance).toHaveText(value);
          await expect(bondBalance.block).toContainText(`Rewards: ${value}`);
        });

        await test.step('Verify rows shown only for non-zero amounts', async () => {
          const rows = [
            {
              label: 'Locked bond',
              amount: bond.locked,
              symbol: 'ETH',
              locator: bondBalance.lockedBondBalance,
            },
            {
              label: 'Bond debt',
              amount: bond.debt,
              symbol: 'stETH',
              locator: bondBalance.debtBalance,
            },
            {
              label: 'Pending to split',
              amount: bond.pendingToSplit,
              symbol: 'stETH',
              locator: bondBalance.pendingToSplitBalance,
            },
            {
              label: 'Rewards to splitters',
              amount: splittable,
              symbol: 'stETH',
              locator: bondBalance.toSplittersBalance,
            },
          ];
          for (const row of rows) {
            if (row.amount > 0n) {
              const value = `${toUiAmount(row.amount)} ${row.symbol}`;
              await expect(row.locator).toHaveText(value);
              await expect(bondBalance.block).toContainText(
                `${row.label}: ${value}`,
              );
            } else {
              await expect(row.locator).toBeHidden();
            }
          }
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
