import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { expect } from '@playwright/test';
import { mnemonicToAccount } from 'viem/accounts';
import { ROLES } from 'tests/shared/consts/roles';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';
import { RPC_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.settings,
    feature: 'Inbox requests',
    story: 'Accept request',
  }),
  () => {
    let snapshotId: string;

    test.beforeAll(async ({ cmSDK }) => {
      snapshotId = await cmSDK.evmSnapshot();
    });

    test.afterAll(async ({ cmSDK }) => {
      if (snapshotId) await cmSDK.evmRevert(snapshotId);
    });

    test('Should accept two requests one by one', async ({
      widgetService,
      forkActionService,
      secretPhrase,
    }) => {
      const { inboxRequestsPage } = widgetService.settingsPage;
      const address = mnemonicToAccount(secretPhrase).address;
      const [rewardsNoId, managerNoId] = await forkActionService.pickOperators(
        2,
        address,
      );

      await forkActionService.proposeReward(rewardsNoId, address);
      await forkActionService.proposeManager(managerNoId, address);
      await inboxRequestsPage.open();

      const rewardsRequest = inboxRequestsPage.getRequestLocator(
        rewardsNoId,
        ROLES.REWARDS,
      );
      const managerRequest = inboxRequestsPage.getRequestLocator(
        managerNoId,
        ROLES.MANAGER,
      );

      await test.step('Both requests are shown', async () => {
        await expect(rewardsRequest).toBeVisible();
        await expect(managerRequest).toBeVisible();
      });

      await inboxRequestsPage.acceptRequest(rewardsNoId, ROLES.REWARDS);

      await test.step('Only the accepted request is gone', async () => {
        await expect(rewardsRequest).toBeHidden({
          timeout: RPC_WAIT_TIMEOUT,
        });
        await expect(
          managerRequest.getByRole('button', { name: 'Accept request' }),
        ).toBeEnabled();
      });

      await inboxRequestsPage.acceptRequest(managerNoId, ROLES.MANAGER);

      await test.step('The second request is gone too', async () => {
        await expect(managerRequest).toBeHidden({
          timeout: RPC_WAIT_TIMEOUT,
        });
      });
    });
  },
);
