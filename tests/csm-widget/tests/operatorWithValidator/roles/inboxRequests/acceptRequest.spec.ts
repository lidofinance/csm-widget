import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { expect } from '@playwright/test';
import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';

import { mnemonicToAccount } from 'viem/accounts';
import { ROLES } from 'tests/shared/consts/roles';
import { InboxRequestsPage } from 'tests/csm-widget/pages/tabs/roles';
import { qase } from 'playwright-qase-reporter/playwright';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';
import { Tags } from 'tests/shared/consts/common.const';
import { RPC_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.roles,
    feature: 'Inbox requests',
    story: 'Accept request',
  }),
  () => {
    let randomId: number;
    let inboxRequestsPage: InboxRequestsPage;
    let snapshotId: string;

    test.beforeAll(async ({ csmSDK }) => {
      snapshotId = await csmSDK.evmSnapshot();
    });

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test.beforeEach(async ({ widgetService, secretPhrase, csmSDK }) => {
      const operators = await csmSDK.getNodeOperatorsByAddress(
        mnemonicToAccount(secretPhrase).address,
      );
      const forbiddenIds = operators.map((x) => Number(x.nodeOperatorId));
      randomId = Array.from({ length: 200 }, (_, i) => i + 1)
        .filter((id) => !forbiddenIds.includes(id))
        .at(Math.floor(Math.random() * (200 - forbiddenIds.length))) as number;
      inboxRequestsPage = widgetService.settingsPage.inboxRequestsPage;
    });

    test(
      qase(309, 'Verify accept request for reward invite'),
      { tag: Tags.smoke },
      async ({ forkActionService, secretPhrase }) => {
        await forkActionService.proposeReward(
          randomId,
          mnemonicToAccount(secretPhrase).address,
        );
        await inboxRequestsPage.open();

        const expectedRequest = inboxRequestsPage.getRequestLocator(
          randomId,
          ROLES.REWARDS,
        );

        await expect(expectedRequest).toBeVisible();

        await inboxRequestsPage.acceptRequest(randomId, ROLES.REWARDS);
        await expect(expectedRequest).toBeHidden({ timeout: RPC_WAIT_TIMEOUT });
      },
    );

    test(
      qase(310, 'Verify accept request for manager invite'),
      async ({ forkActionService, secretPhrase }) => {
        await forkActionService.proposeManager(
          randomId,
          mnemonicToAccount(secretPhrase).address,
        );
        await inboxRequestsPage.open();

        const expectedRequest = inboxRequestsPage.getRequestLocator(
          randomId,
          ROLES.MANAGER,
        );

        await expect(expectedRequest).toBeVisible();

        await inboxRequestsPage.acceptRequest(randomId, ROLES.MANAGER);
        await expect(expectedRequest).toBeHidden({ timeout: RPC_WAIT_TIMEOUT });
      },
    );

    test('Should accept two requests one by one', async ({
      forkActionService,
      secretPhrase,
    }) => {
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
        await expect(rewardsRequest).toBeHidden({ timeout: RPC_WAIT_TIMEOUT });
        await expect(
          managerRequest.getByRole('button', { name: 'Accept request' }),
        ).toBeEnabled();
      });

      await inboxRequestsPage.acceptRequest(managerNoId, ROLES.MANAGER);

      await test.step('The second request is gone too', async () => {
        await expect(managerRequest).toBeHidden({ timeout: RPC_WAIT_TIMEOUT });
      });
    });

    test('Should show requests from operators of every type', async ({
      forkActionService,
      secretPhrase,
    }) => {
      const address = mnemonicToAccount(secretPhrase).address;
      const csm02 = forkActionService.forModule(MODULE_NAME.CSM_02);

      const [def, ics, idvtc] = await forkActionService.pickOperators(
        3,
        address,
        0n,
      );
      const [v2] = await csm02.pickOperators(1, address, 0n);
      await forkActionService.setOperatorCurve('ics', ics);
      await forkActionService.setOperatorCurve('idvtc', idvtc);

      const requests = [
        { type: '0x01', fork: forkActionService, noId: def },
        { type: 'ICS', fork: forkActionService, noId: ics },
        { type: 'IDVTC', fork: forkActionService, noId: idvtc },
        { type: '0x02', fork: csm02, noId: v2 },
      ];

      for (const { fork, noId } of requests) {
        await fork.proposeReward(noId, address);
      }
      await inboxRequestsPage.open();

      for (const { type, fork, noId } of requests) {
        await test.step(`${type} request is shown`, async () => {
          await expect(
            inboxRequestsPage.getRequestLocator(
              noId,
              ROLES.REWARDS,
              fork.module,
            ),
          ).toContainText(type);
        });
      }
    });
  },
);
