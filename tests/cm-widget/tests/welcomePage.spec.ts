import { WelcomePage } from '../pages';
import { test } from './test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { PAGE_WAIT_TIMEOUT } from '../../shared/consts/timeouts';
import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { MatomoService } from 'tests/shared/services/matomo.service';

test.describe(
  ...suite({
    epic: EPIC.landing,
    story: 'Without wallet',
  }),
  () => {
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ page, widgetConfig }) => {
      matomoEventService = new MatomoService(page, widgetConfig);
    });

    test(
      qase(1, 'Should open connect modal after click to "Connect wallet"'),
      async ({ page }) => {
        const homePage = new WelcomePage(page);
        await homePage.goto();

        await test.step('Check "Connect wallet" button text', async () => {
          await expect(
            homePage.welcomeSection.connectWalletBtn,
            '"Connect wallet" button should have correct label',
          ).toContainText('Connect wallet');
        });

        await test.step('Click "Connect wallet", check Matomo event and modal', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_connect_wallet_to_become_no',
            ),
            homePage.welcomeSection.connectWalletBtn.click(),
          ]);
          await expect(
            homePage.connectWalletModal.modal,
            'Connect wallet modal should be visible after click',
          ).toBeVisible();
        });
      },
    );

    test(
      qase(3, 'Should display correct text content in welcome section'),
      async ({ page }) => {
        const homePage = new WelcomePage(page);
        await homePage.goto();

        const { mainContent } = homePage.welcomeSection;

        await test.step('Check heading text', async () => {
          await expect(
            mainContent.getByRole('heading', {
              name: 'Validate with Lido',
              level: 2,
            }),
            'Welcome section should display "Validate with Lido" heading',
          ).toBeVisible();
        });

        await test.step('Check description text', async () => {
          await expect(
            mainContent,
            'Welcome section should display the first description paragraph',
          ).toContainText(
            'Become a Lido Node Operator or access your existing operator.',
          );
          await expect(
            mainContent,
            'Welcome section should display the second description paragraph',
          ).toContainText(
            "Run validators through one of Lido's staking modules. Connect your wallet to manage an existing operator or explore available modules to find the setup that fits your infrastructure.",
          );
        });
      },
    );

    test(
      qase(
        4,
        'Should open a new tab after click to "Learn More" in Curated v2 card',
      ),
      async ({ page }) => {
        const homePage = new WelcomePage(page);
        await homePage.goto();

        await test.step('Click "Learn More", check Matomo event and new tab URL', async () => {
          const [detailedPage] = await Promise.all([
            homePage.waitForPage(PAGE_WAIT_TIMEOUT),
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_validate_learn_more_cm',
            ),
            homePage.welcomeSection.curatedV2LearnMoreLink.click(),
          ]);

          expect(
            detailedPage.url().toLowerCase(),
            'New tab should open Lido operator portal for Curated Module v2',
          ).toContain(
            'https://operatorportal.lido.fi/modules/curated-module-v2-1',
          );
        });
      },
    );

    test(
      qase(5, 'Should display correct text content in Curated v2 card'),
      async ({ page }) => {
        const homePage = new WelcomePage(page);
        await homePage.goto();

        const { curatedV2Card } = homePage.welcomeSection;

        await test.step('Check status tag text', async () => {
          await expect(
            curatedV2Card,
            'Curated v2 card should display "No active onboardings" tag',
          ).toContainText('No active onboardings');
        });

        await test.step('Check heading text', async () => {
          await expect(
            curatedV2Card.getByRole('heading'),
            'Curated v2 card should display "Curated v2" heading',
          ).toHaveText('Curated v2');
        });

        await test.step('Check description text', async () => {
          await expect(
            curatedV2Card,
            'Curated v2 card should display module description',
          ).toContainText(
            'Allow-listed bonded module for professional staking providers',
          );
        });
      },
    );
  },
);
