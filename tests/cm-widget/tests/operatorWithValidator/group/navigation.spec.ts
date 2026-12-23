import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.group,
    story: 'Navigation',
  }),
  () => {
    let noId: number;

    test.beforeEach(async ({ widgetService }) => {
      await widgetService.groupPage.open();
      noId = await widgetService.extractNodeOperatorId();
    });

    test(
      qase(
        216,
        'Should navigate to group page from dashboard via operator group link',
      ),
      async ({ widgetService }) => {
        const { dashboardPage, groupPage, page } = widgetService;

        await test.step('Open the Dashboard page', async () => {
          await dashboardPage.open();
          await expect(dashboardPage.operatorGroupLink).toBeVisible({
            timeout: PAGE_WAIT_TIMEOUT,
          });
        });

        await test.step('Click the operator group link', async () => {
          await dashboardPage.operatorGroupLink.click();
          await expect(page).toHaveURL(/\/operators/);
          await expect(groupPage.pageTitle).toContainText('Operator Group #');
        });
      },
    );

    test(
      qase(
        217,
        'Should navigate to dashboard on "View dashboard" button click',
      ),
      async ({ widgetService }) => {
        const op0 = widgetService.groupPage.operator(noId);

        await test.step('Click "View dashboard" on the current operator card', async () => {
          await expect(op0.goToDashboardButton).toBeVisible({
            timeout: PAGE_WAIT_TIMEOUT,
          });
          await op0.goToDashboardButton.click();
        });

        await test.step('Dashboard page is opened', async () => {
          await expect(widgetService.page).toHaveURL(/\/$/);
        });
      },
    );
  },
);
