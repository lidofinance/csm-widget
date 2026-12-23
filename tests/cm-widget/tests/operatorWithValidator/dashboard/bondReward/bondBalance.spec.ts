/* eslint-disable no-irregular-whitespace */
import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { USD_AMOUNT_REGEX } from '../../../../../shared/consts/regexp.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { Tags } from 'tests/shared/consts/common.const';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';
import { MatomoService } from 'tests/shared/services/matomo.service';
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
  () => {
    let snapshotId: string;
    let noId: number;
    let matomoEventService: MatomoService;

    test.beforeAll(async ({ cmSDK, forkActionService, widgetService }) => {
      snapshotId = await cmSDK.evmSnapshot();

      await test.step('Set up: add excess bond', async () => {
        await widgetService.dashboardPage.open();
        noId = await widgetService.extractNodeOperatorId();
        await forkActionService.addBond(noId, '2');
      });
    });

    test.beforeEach(async ({ widgetConfig, widgetService }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
      await widgetService.dashboardPage.open();
    });

    test.afterAll(async ({ cmSDK }) => {
      if (snapshotId) await cmSDK.evmRevert(snapshotId);
    });

    test(
      qase(134, 'Should correctly display the balance'),
      { tag: [Tags.smoke] },
      async ({ widgetService, cmSDK }) => {
        const bondBalance = widgetService.dashboardPage.bondRewards.bondBalance;

        const nodeOperatorId = BigInt(noId);

        const { bond, rewards, splittable } =
          await test.step('Get bond, rewards and fee splits from contracts', async () => {
            const [bond, rewards, feeSplits] = await Promise.all([
              cmSDK.operator.getBondBalance(nodeOperatorId),
              cmSDK.rewards.getRewards(nodeOperatorId),
              cmSDK.operator.getFeeSplits(nodeOperatorId),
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

        await test.step('Verify "Excess bond" row', async () => {
          const value = `${toUiAmount(bond.delta)} stETH`;
          expect(bond.isInsufficient, 'Bond should be in excess').toBe(false);
          await expect(bondBalance.excessBondBalance).toHaveText(value);
          await expect(bondBalance.block).toContainText(
            `Excess bond: ${value}`,
          );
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
      qase(135, 'Tooltip verification for "Your balance" field'),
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

    test(
      qase(472, 'Should navigate to bond page on header link click'),
      async ({ widgetService }) => {
        const { bondBalance } = widgetService.dashboardPage.bondRewards;

        await test.step('Click section header link and check Matomo event', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'csm_widget_dashboard_bond_section',
            ),
            bondBalance.sectionHeaderLink.click(),
          ]);
        });

        await test.step('Check navigation to bond page', async () => {
          await expect(
            widgetService.page,
            'Should navigate to bond page',
          ).toHaveURL(/\/bond$/);
        });
      },
    );
  },
);
