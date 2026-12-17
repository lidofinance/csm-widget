import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { MatomoService } from 'tests/shared/services/matomo.service';
import { qase } from 'playwright-qase-reporter/playwright';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    // a single spec on its own section, so no feature level
    feature: null,
    story: 'Roles section',
  }),
  async () => {
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ widgetService, widgetConfig }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
      await widgetService.dashboardPage.open();
    });

    test(
      qase(140, 'Should open Roles page after click to section arrow'),
      async ({ widgetService }) => {
        await expect(
          widgetService.dashboardPage.rolesSection.sectionHeaderLink,
        ).toHaveText('Settings');

        await Promise.all([
          matomoEventService.waitForEvent(
            'e_n',
            'csm_widget_dashboard_roles_section',
          ),
          widgetService.page.waitForURL(/\/settings$/),
          widgetService.dashboardPage.rolesSection.sectionHeaderLink.click(),
        ]);
      },
    );
  },
);
