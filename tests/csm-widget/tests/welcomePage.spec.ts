import { WelcomePage } from 'tests/csm-widget/pages';
import { test } from './test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { MatomoService } from 'tests/shared/services/matomo.service';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { expect } from '@playwright/test';

test.describe(
  ...suite({
    epic: EPIC.landing,
    story: 'Without wallet',
  }),
  async () => {
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ page, widgetConfig }) => {
      matomoEventService = new MatomoService(page, widgetConfig);
    });

    test(
      qase(57, 'Should open connect modal after click to "Connect wallet"'),
      async ({ page, widgetConfig }) => {
        const homePage = new WelcomePage(page);

        await Promise.all([
          matomoEventService.waitForEvent(
            'e_n',
            'csm_widget_view_welcome_page',
          ),
          matomoEventService.waitForEvent(
            'url',
            widgetConfig.standConfig.standUrl,
          ),
          homePage.goto(),
        ]);

        await Promise.all([
          matomoEventService.waitForEvent(
            'e_n',
            'csm_widget_connect_wallet_to_become_no',
          ),
          homePage.welcomeSection.connectWalletBtn.click(),
        ]);

        await homePage.connectWalletModal.modal.waitFor({ state: 'visible' });
      },
    );

    test(
      qase(58, 'Should open connect modal after click to "Join CSM"'),
      async ({ page }) => {
        const homePage = new WelcomePage(page);
        await homePage.goto();

        await Promise.all([
          matomoEventService.waitForEvent(
            'e_n',
            'csm_widget_validate_join_csm',
          ),
          homePage.welcomeSection.joinCsmLink.click(),
        ]);
        await expect(page).toHaveURL(/\/csm$/);

        await Promise.all([
          matomoEventService.waitForEvent(
            'e_n',
            'csm_widget_connect_wallet_to_become_no',
          ),
          homePage.welcomeSection.createNodeOperatorBtn.click(),
        ]);

        await homePage.connectWalletModal.modal.waitFor({ state: 'visible' });
      },
    );

    test(
      qase(406, 'Should open detailed link for docs after click'),
      async ({ page }) => {
        const homePage = new WelcomePage(page);
        await homePage.goto();

        const [detailedLink] = await Promise.all([
          homePage.waitForPage(PAGE_WAIT_TIMEOUT),
          matomoEventService.waitForEvent(
            'e_n',
            'csm_widget_welcome_module_detailed_link',
          ),
          homePage.welcomeSection.detailedLink.click(),
        ]);

        expect(detailedLink.url().toLowerCase()).toContain(
          `https://operatorportal.lido.fi/modules/community-staking-module`,
        );
      },
    );
  },
);
