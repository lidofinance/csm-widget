import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';
import { Tags } from 'tests/shared/consts/common.const';
import { MatomoService } from 'tests/shared/services/matomo.service';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Keys',
    story: 'Stake & keys',
  }),
  () => {
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ widgetConfig, widgetService }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
      await widgetService.dashboardPage.open();
    });

    test(
      qase(150, 'Should display section header with navigation link'),
      async ({ widgetService }) => {
        const { keysSection } = widgetService.dashboardPage;

        await test.step('Check section title is visible', async () => {
          await expect(
            keysSection.section,
            'Stake section should be visible',
          ).toBeVisible();
          await expect(
            keysSection.section,
            'Section should contain "Stake" title',
          ).toContainText('Stake');
        });

        await test.step('Check navigation link is present', async () => {
          await expect(
            keysSection.sectionHeaderLink,
            'Section header link should be visible',
          ).toHaveText('Keys');
          await expect(keysSection.sectionHeaderLink).toHaveAttribute(
            'href',
            '/keys',
          );
        });
      },
    );

    test(
      qase(147, 'Should display keys chip in Stake card header'),
      async ({ widgetService }) => {
        const { keysSection } = widgetService.dashboardPage;

        await test.step('Check keys chip is visible', async () => {
          await expect(
            keysSection.keysChip,
            'Keys chip should be visible',
          ).toHaveText(/Enough keys|Add \d+ more keys?/);
        });
      },
    );

    test(
      qase(148, 'Should display key status counters in Stake card'),
      async ({ widgetService }) => {
        const { keysSection } = widgetService.dashboardPage;

        await test.step('Check "Pending activation" counter', async () => {
          await expect(keysSection.section).toContainText(
            'Pending activation:',
          );
          await expect(keysSection.keysPendingActivationCount).toHaveText(
            /^\d+$/,
          );
        });
      },
    );

    test(
      qase(151, 'Should display all three stake columns with correct labels'),
      async ({ widgetService }) => {
        const { keysSection } = widgetService.dashboardPage;

        const columns = [
          { locator: keysSection.stakeColumnActive, label: 'Active, ETH' },
          {
            locator: keysSection.stakeColumnDepositable,
            label: 'Depositable, ETH',
          },
          { locator: keysSection.stakeColumnTsa, label: 'TSA, ETH' },
        ];

        for (const { locator, label } of columns) {
          await test.step(`Check "${label}" column is visible with label`, async () => {
            await expect(
              locator,
              `"${label}" column should be visible`,
            ).toBeVisible();
            await expect(
              locator,
              `"${label}" column should contain label`,
            ).toContainText(label);
          });
        }
      },
    );

    test(
      qase(152, 'Should display correct tooltips for stake columns'),
      async ({ widgetService }) => {
        const { keysSection } = widgetService.dashboardPage;

        const columns = [
          {
            tooltipIcon: keysSection.stakeColumnActiveTooltip,
            label: 'Active, ETH',
            tooltip:
              'The amount of ETH currently staked by the Lido protocol with this Node Operator',
          },
          {
            tooltipIcon: keysSection.stakeColumnDepositableTooltip,
            label: 'Depositable, ETH',
            tooltip:
              'Available capacity ready to receive stake from the Lido protocol',
          },
          {
            tooltipIcon: keysSection.stakeColumnTsaTooltip,
            label: 'TSA, ETH',
            tooltip: 'Target Stake Allocation',
          },
        ];

        for (const { tooltipIcon, label, tooltip } of columns) {
          await test.step(`Check tooltip for "${label}" column`, async () => {
            const tooltipContent =
              await widgetService.dashboardPage.openTooltip(tooltipIcon);
            await expect.soft(tooltipContent).toHaveText(tooltip);
          });
        }
      },
    );

    test(
      qase(153, 'Should display correct depositable keys count from chain'),
      { tag: [Tags.smoke] },
      async ({ widgetService, cmSDK }) => {
        const { keysSection } = widgetService.dashboardPage;

        const nodeOperatorId = await widgetService.extractNodeOperatorId();
        const { depositableKeys } =
          await cmSDK.getNodeOperatorInfo(nodeOperatorId);
        const expectedText =
          depositableKeys === 1 ? '1 key' : `${depositableKeys} keys`;

        await expect(
          keysSection.stakeColumnDepositableKeys,
          `Depositable keys count should show "${expectedText}"`,
        ).toHaveText(expectedText);
      },
    );

    test(
      qase(154, 'Should navigate to keys page on header link click'),
      async ({ widgetService }) => {
        const { keysSection } = widgetService.dashboardPage;

        await test.step('Click section header link and check Matomo event', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_dashboard_keys_section',
            ),
            keysSection.sectionHeaderLink.click(),
          ]);
        });

        await test.step('Check navigation to keys page', async () => {
          await expect(
            widgetService.page,
            'Should navigate to keys page',
          ).toHaveURL(/\/keys$/);
        });
      },
    );
  },
);
