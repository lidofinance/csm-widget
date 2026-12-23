import { expect } from '@playwright/test';
import { mnemonicToAccount } from 'viem/accounts';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';
import {
  getAvailableToClaim,
  getSplittable,
  getTotalShare,
  toUiAmount,
} from 'tests/shared/helpers/bond';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

// 3-address split: 50% + 25% + 25% = 100% (all rewards go to splitters)
const STANDARD_SPLITS = [{ share: '50' }, { share: '25' }, { share: '25' }];

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Splitters',
  }),
  () => {
    let snapshotId: string;
    let noId: number;

    test.beforeAll(
      async ({ csmSDK, forkActionService, widgetService, secretPhrase }) => {
        snapshotId = await csmSDK.evmSnapshot();

        await widgetService.dashboardPage.open();
        noId = await widgetService.extractNodeOperatorId();
        await forkActionService.addBond(noId, '2');

        await test.step('Configure 3 splitters via Settings (50% / 25% / 25%)', async () => {
          const splits = STANDARD_SPLITS.map((s, i) => ({
            address: mnemonicToAccount(secretPhrase, { accountIndex: i + 1 })
              .address,
            share: s.share,
          }));
          await widgetService.settingsPage.splitsPage.open();
          await widgetService.settingsPage.splitsPage.clickSetupSplits();
          for (const [i, split] of splits.entries()) {
            await widgetService.settingsPage.splitsPage.addSplit(i, split);
          }
          await widgetService.settingsPage.splitsPage.submitAndConfirm();
        });

        await forkActionService.reportRewards();

        await widgetService.dashboardPage.open();
      },
    );

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test('Should show splitters amounts on balance cards', async ({
      widgetService,
      csmSDK,
    }) => {
      const { bondBalance, availableToClaim } =
        widgetService.dashboardPage.bondRewards;
      const nodeOperatorId = BigInt(noId);

      const { bond, rewards, totalShare } =
        await test.step('Get bond, rewards and fee splits from contracts', async () => {
          const [bond, rewards, feeSplits] = await Promise.all([
            csmSDK.operator.getBondBalance(nodeOperatorId),
            csmSDK.rewards.getRewards(nodeOperatorId),
            csmSDK.operator.getFeeSplits(nodeOperatorId),
          ]);
          return {
            bond,
            rewards: rewards.available,
            totalShare: getTotalShare(feeSplits),
          };
        });

      await test.step('Verify "Rewards to splitters" row', async () => {
        const splittable = getSplittable(rewards, totalShare);
        expect(splittable, 'Rewards should go to splitters').toBeGreaterThan(
          0n,
        );
        const value = `${toUiAmount(splittable)} stETH`;
        await expect(bondBalance.toSplittersBalance).toHaveText(value);
        await expect(bondBalance.block).toContainText(
          `Rewards to splitters: ${value}`,
        );
      });

      await test.step('Verify "Pending to split" row', async () => {
        if (bond.pendingToSplit > 0n) {
          const value = `${toUiAmount(bond.pendingToSplit)} stETH`;
          await expect(bondBalance.pendingToSplitBalance).toHaveText(value);
          await expect(bondBalance.block).toContainText(
            `Pending to split: ${value}`,
          );
        } else {
          await expect(bondBalance.pendingToSplitBalance).toBeHidden();
        }
      });

      await test.step('Verify "Your balance" value', async () => {
        await expect(bondBalance.commonBalance).toHaveText(
          toUiAmount(bond.current),
        );
      });

      await test.step('Verify "Available to claim" value', async () => {
        await expect(availableToClaim.commonBalance).toHaveText(
          toUiAmount(getAvailableToClaim(bond, rewards, totalShare)),
        );
      });
    });
  },
);
