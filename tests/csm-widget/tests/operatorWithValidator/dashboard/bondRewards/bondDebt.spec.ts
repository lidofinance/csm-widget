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
    story: 'Bond debt',
  }),
  () => {
    let snapshotId: string;
    let noId: number;

    test.beforeAll(async ({ csmSDK, forkActionService, widgetService }) => {
      snapshotId = await csmSDK.evmSnapshot();

      await widgetService.dashboardPage.open();
      noId = await widgetService.extractNodeOperatorId();
      await test.step('Create bond debt via penalty above the bond + settle', async () => {
        const bond = await csmSDK.operator.getBondBalance(BigInt(noId));
        // current + 1 ETH: settlement burns the whole bond, the rest becomes debt
        await forkActionService.reportPenalty(
          noId,
          formatEther(bond.current + ONE_ETH),
        );
        await forkActionService.settlePenalty(noId);
      });

      await widgetService.dashboardPage.open();
    });

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test('Should show bond debt on balance cards', async ({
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

      await test.step('Verify "Bond debt" row', async () => {
        expect(bond.debt, 'Operator should have bond debt').toBeGreaterThan(0n);
        const value = `${toUiAmount(bond.debt)} stETH`;
        await expect(bondBalance.debtBalance).toHaveText(value);
        await expect(bondBalance.block).toContainText(`Bond debt: ${value}`);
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
