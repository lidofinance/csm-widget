import { expect } from '@playwright/test';
import { formatEther } from 'viem';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';
import {
  getAvailableToClaim,
  getTotalShare,
  toUiAmount,
} from 'tests/shared/helpers/bond';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

const ONE_ETH = 1_000_000_000_000_000_000n;

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Insufficient bond',
  }),
  () => {
    let snapshotId: string;
    let noId: number;

    test.beforeAll(async ({ csmSDK, forkActionService, widgetService }) => {
      snapshotId = await csmSDK.evmSnapshot();

      await widgetService.dashboardPage.open();
      noId = await widgetService.extractNodeOperatorId();
      await test.step('Make bond insufficient via penalty + settle', async () => {
        const bond = await csmSDK.operator.getBondBalance(BigInt(noId));
        // delta + 1 ETH ensures bond drops below required after settlement
        await forkActionService.reportPenalty(
          noId,
          formatEther(bond.delta + ONE_ETH),
        );
        await forkActionService.settlePenalty(noId);
      });

      await widgetService.dashboardPage.open();
    });

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test('Should show insufficient bond on balance cards', async ({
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

      await test.step('Verify "Insufficient bond" row', async () => {
        expect(bond.isInsufficient, 'Bond should be insufficient').toBe(true);
        const value = `${toUiAmount(bond.delta)} stETH`;
        await expect(bondBalance.excessBondBalance).toHaveText(value);
        await expect(bondBalance.block).toContainText(
          `Insufficient bond: ${value}`,
        );
        await expect(bondBalance.block).not.toContainText('Excess bond');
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
