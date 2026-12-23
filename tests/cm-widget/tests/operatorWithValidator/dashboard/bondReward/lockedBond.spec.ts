import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';
import {
  getAvailableToClaim,
  getTotalShare,
  toUiAmount,
} from 'tests/shared/helpers/bond';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Locked bond',
  }),
  () => {
    let snapshotId: string;
    let noId: number;

    test.beforeAll(async ({ cmSDK, forkActionService, widgetService }) => {
      snapshotId = await cmSDK.evmSnapshot();

      await widgetService.dashboardPage.open();
      noId = await widgetService.extractNodeOperatorId();
      await forkActionService.addBond(noId, '2');
      await forkActionService.reportPenalty(noId, '1');

      await widgetService.dashboardPage.open();
    });

    test.afterAll(async ({ cmSDK }) => {
      if (snapshotId) await cmSDK.evmRevert(snapshotId);
    });

    test('Should show locked bond on balance cards', async ({
      widgetService,
      cmSDK,
    }) => {
      const { bondBalance, availableToClaim } =
        widgetService.dashboardPage.bondRewards;
      const nodeOperatorId = BigInt(noId);

      const { bond, rewards, totalShare } =
        await test.step('Get bond, rewards and fee splits from contracts', async () => {
          const [bond, rewards, feeSplits] = await Promise.all([
            cmSDK.operator.getBondBalance(nodeOperatorId),
            cmSDK.rewards.getRewards(nodeOperatorId),
            cmSDK.operator.getFeeSplits(nodeOperatorId),
          ]);
          return {
            bond,
            rewards: rewards.available,
            totalShare: getTotalShare(feeSplits),
          };
        });

      await test.step('Verify "Locked bond" row', async () => {
        expect(bond.locked, 'Bond should be locked').toBeGreaterThan(0n);
        const value = `${toUiAmount(bond.locked)} ETH`;
        await expect(bondBalance.lockedBondBalance).toHaveText(value);
        await expect(bondBalance.block).toContainText(`Locked bond: ${value}`);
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
