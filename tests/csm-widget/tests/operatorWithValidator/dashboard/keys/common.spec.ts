import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { MatomoService } from 'tests/shared/services/matomo.service';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    // a single spec on its own section, so no feature level
    feature: null,
    story: 'Keys section',
  }),
  async () => {
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ widgetService, widgetConfig }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
      await widgetService.dashboardPage.open();
    });

    test('Should show Active keys card', async ({ widgetService }) => {
      const keysSection = widgetService.dashboardPage.keysSection;

      await test.step('Verify card title and link', async () => {
        await expect(keysSection.section).toContainText('Active keys');
        await expect(keysSection.sectionHeaderLink).toHaveText('All keys');
        await expect(keysSection.sectionHeaderLink).toHaveAttribute(
          'href',
          '/keys',
        );
      });

      await test.step('Verify active and live keys counters', async () => {
        await expect(keysSection.keysActiveCount).toHaveText(/^\d+$/);
        await expect(keysSection.keysLiveCount).toHaveText(/^\/\d+$/);
      });

      await test.step('Verify tooltip', async () => {
        const tooltip = await widgetService.dashboardPage.openTooltip(
          keysSection.tooltipIcon,
        );
        await expect(tooltip).toHaveText(
          'Active keys out of all non-withdrawn keys of the Node Operator',
        );
      });
    });

    test(
      qase(422, 'Should open Keys page after click to section arrow'),
      async ({ widgetService }) => {
        await Promise.all([
          matomoEventService.waitForEvent(
            'e_n',
            'csm_widget_dashboard_keys_section',
          ),
          widgetService.page.waitForURL(/\/keys$/),
          widgetService.dashboardPage.keysSection.sectionHeaderLink.click(),
        ]);
      },
    );
  },
);
