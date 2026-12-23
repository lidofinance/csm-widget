import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { expect } from '@playwright/test';
// eslint-disable-next-line import/no-extraneous-dependencies
import { mnemonicToAccount } from 'viem/accounts';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { generateAddress, trimAddress } from 'tests/shared/helpers/accountData';
import { qase } from 'playwright-qase-reporter/playwright';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.roles,
    feature: 'Rewards address',
    story: 'With proposed address',
  }),
  () => {
    let proposedAddress: string;

    test.beforeAll(async ({ widgetService }) => {
      await widgetService.settingsPage.rewardsAddressPage.open();
      proposedAddress = generateAddress();
      await widgetService.settingsPage.rewardsAddressPage.proposeNewAddress(
        proposedAddress,
      );
    });

    test.afterAll(async ({ widgetService, csmSDK }) => {
      await widgetService.settingsPage.rewardsAddressPage.open();
      await widgetService.page.waitForTimeout(1000);

      const noId = await widgetService.extractNodeOperatorId();
      if (await csmSDK.isPendingRole(noId, 'rewards')) {
        await widgetService.settingsPage.rewardsAddressPage.revokePendingRole();
      }
    });

    test(
      qase(213, 'Verify the addresses field with proposed address'),
      async ({ widgetService, secretPhrase }) => {
        const rewardsAddressPage =
          widgetService.settingsPage.rewardsAddressPage;
        const address = mnemonicToAccount(secretPhrase).address;

        await test.step('Verify the "Current rewards address" field', async () => {
          await expect(rewardsAddressPage.currentTitledAddress).toBeVisible();
          await expect(rewardsAddressPage.currentTitledAddress).toContainText(
            'Current Rewards Address',
          );

          await expect(rewardsAddressPage.currentAddress).toContainText(
            trimAddress(address, 6),
          );
        });

        await test.step('Verify that proposal address is visible', async () => {
          await expect(rewardsAddressPage.proposedAddress).toBeVisible();
          await expect(rewardsAddressPage.pendingTitledAddress).toContainText(
            'Change pending',
          );
          await expect(rewardsAddressPage.proposedAddress).toContainText(
            'A new Rewards Address has been proposed and is waiting for confirmation',
          );

          const actionRequired = rewardsAddressPage.proposedAddress.getByTestId(
            'pendingActionRequired',
          );
          await expect(actionRequired).toContainText(
            'Connect your wallet with the proposed address',
          );
          await expect(actionRequired).toContainText(
            'Go to Settings tab → Inbox requests to confirm the change',
          );
        });
      },
    );

    test(qase(236, 'Verify input appearence'), async ({ widgetService }) => {
      const rewardsAddressPage = widgetService.settingsPage.rewardsAddressPage;

      await test.step('Verify input', async () => {
        await expect(rewardsAddressPage.addressInput).toBeVisible();
        await expect(rewardsAddressPage.addressInput).toHaveAttribute(
          'placeholder',
          'Ethereum address or ENS name',
        );
        await expect(rewardsAddressPage.inputLabel).toContainText(
          'New Rewards Address',
        );
      });
    });

    test(qase(237, 'Verify button appearence'), async ({ widgetService }) => {
      const rewardsAddressPage = widgetService.settingsPage.rewardsAddressPage;

      await test.step('Verify button', async () => {
        await expect(rewardsAddressPage.proposeButton).toBeVisible();
        await expect(rewardsAddressPage.proposeButton).toContainText(
          'Propose a new Rewards Address',
        );
      });

      await test.step('Verify explanatory note below the button', async () => {
        await expect(rewardsAddressPage.note).toBeVisible();
        await expect(rewardsAddressPage.note).toContainText(
          'To complete the address change, the owner of the new address must confirm the change',
        );
      });
    });

    test(
      qase(214, 'Should open etherscan for current rewards address'),
      async ({ widgetService, widgetConfig, secretPhrase }) => {
        const rewardsAddressPage =
          widgetService.settingsPage.rewardsAddressPage;

        await test.step('Verify erherscan for current address', async () => {
          const [etherscanPage] = await Promise.all([
            widgetService.dashboardPage.waitForPage(PAGE_WAIT_TIMEOUT),
            rewardsAddressPage.currentAddressEtherscanLink.click(),
          ]);
          expect(etherscanPage.url().toLowerCase()).toContain(
            `${widgetConfig.standConfig.networkConfig.scan}address/${mnemonicToAccount(secretPhrase).address.toLowerCase()}`,
          );
          await etherscanPage.close();
          await widgetService.page.waitForTimeout(5000);
        });

        await test.step('Verify erherscan for pending address', async () => {
          const [etherscanPageForPending] = await Promise.all([
            widgetService.dashboardPage.waitForPage(PAGE_WAIT_TIMEOUT),
            rewardsAddressPage.pendingAddressEtherscanLink.click(),
          ]);
          expect(etherscanPageForPending.url().toLowerCase()).toContain(
            `${widgetConfig.standConfig.networkConfig.scan}address/${proposedAddress.toLowerCase()}`,
          );
        });
      },
    );

    test(
      qase(215, 'Propose a new Rewards Address with invalid input'),
      async ({ widgetService }) => {
        const rewardsAddressPage =
          widgetService.settingsPage.rewardsAddressPage;

        await rewardsAddressPage.addressInput.fill(`${generateAddress()}1`);
        await rewardsAddressPage.addressInput.blur();

        const expectedTooltipError = 'Specify a valid address or ENS name';
        await expect(rewardsAddressPage.validationInputTooltip).toContainText(
          expectedTooltipError,
        );
        await expect(rewardsAddressPage.proposeButton).toBeDisabled();
      },
    );

    test(
      qase(216, 'Propose a new Rewards Address with same address'),
      async ({ widgetService, secretPhrase }) => {
        const rewardsAddressPage =
          widgetService.settingsPage.rewardsAddressPage;

        await rewardsAddressPage.addressInput.fill(
          mnemonicToAccount(secretPhrase).address,
        );
        await rewardsAddressPage.addressInput.blur();
        const expectedTooltipError = 'Should not be same as current address';
        await expect(rewardsAddressPage.validationInputTooltip).toContainText(
          expectedTooltipError,
        );
        await expect(rewardsAddressPage.proposeButton).toBeDisabled();
      },
    );
  },
);
