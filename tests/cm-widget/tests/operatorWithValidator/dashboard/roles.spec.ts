/* eslint-disable no-irregular-whitespace */
import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { mnemonicToAccount } from 'viem/accounts';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';
import { MatomoService } from 'tests/shared/services/matomo.service';
import { Tags } from 'tests/shared/consts/common.const';

test.use({ secretPhrase: PRESETS.ONLY_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Roles',
    story: 'Views address',
  }),
  () => {
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ widgetConfig, widgetService }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
      await widgetService.dashboardPage.open();
    });

    test(
      qase(127, 'Should correct display reward address information'),
      { tag: Tags.smoke },
      async ({ widgetService, widgetConfig, secretPhrase }) => {
        const rewardAddressRow =
          widgetService.dashboardPage.rolesSection.rewardAddressRow;
        const currentAddress = mnemonicToAccount(secretPhrase).address;

        await test.step('Check reward address information', async () => {
          await expect(rewardAddressRow).toContainText('Rewards:');
          await expect(rewardAddressRow).toContainText(currentAddress);
        });

        await test.step('Check reward address etherscan link and Matomo event', async () => {
          const [etherscanPage] = await Promise.all([
            widgetService.dashboardPage.waitForPage(PAGE_WAIT_TIMEOUT),
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_etherscan_address_link',
            ),
            rewardAddressRow.getByRole('link').click(),
          ]);
          expect(etherscanPage.url()).toContain(
            `${widgetConfig.standConfig.networkConfig.scan}address/${currentAddress}`,
          );
        });
      },
    );

    test(
      qase(128, 'Should correct display manager address information'),
      async ({ widgetService, widgetConfig, secretPhrase }) => {
        const managerAddressRow =
          widgetService.dashboardPage.rolesSection.managerAddressRow;
        const currentAddress = mnemonicToAccount(secretPhrase).address;

        await test.step('Check manager address information', async () => {
          await expect(managerAddressRow).toContainText('Manager:');
          await expect(managerAddressRow).toContainText(currentAddress);
        });

        await test.step('Check manager address etherscan link and Matomo event', async () => {
          const [etherscanPage] = await Promise.all([
            widgetService.dashboardPage.waitForPage(PAGE_WAIT_TIMEOUT),
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_etherscan_address_link',
            ),
            managerAddressRow.getByRole('link').click(),
          ]);
          expect(etherscanPage.url()).toContain(
            `${widgetConfig.standConfig.networkConfig.scan}address/${currentAddress}`,
          );
        });
      },
    );

    test(
      qase(465, 'Should navigate to settings on header link click'),
      async ({ widgetService }) => {
        const { rolesSection } = widgetService.dashboardPage;

        await test.step('Check section header link text', async () => {
          await expect(rolesSection.sectionHeaderLink).toHaveText('Settings');
        });

        await test.step('Click section header link and check Matomo event', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_dashboard_roles_section',
            ),
            rolesSection.sectionHeaderLink.click(),
          ]);
        });

        await test.step('Check navigation to settings page', async () => {
          await expect(
            widgetService.page,
            'Should navigate to settings page',
          ).toHaveURL(/\/settings$/);
        });
      },
    );
  },
);
