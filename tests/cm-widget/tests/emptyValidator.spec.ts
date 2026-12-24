import { generateMnemonic } from 'viem/accounts';
import { wordlist as english } from '@scure/bip39/wordlists/english.js';
import { test } from './test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { PAGE_WAIT_TIMEOUT } from '../../shared/consts/timeouts';
import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { Tags } from 'tests/shared/consts/common.const';
import { MatomoService } from 'tests/shared/services/matomo.service';

test.use({ secretPhrase: generateMnemonic(english, 128) });

test.describe(
  ...suite({
    epic: EPIC.landing,
    story: 'Wallet without operator',
  }),
  () => {
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ widgetConfig, widgetService }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
    });

    test(
      qase(
        10,
        'Should not display "Create new NO" in Curated v2 card for not eligible wallet',
      ),
      { tag: [Tags.smoke] },
      async ({ widgetService }) => {
        const { notEligiblePage } = widgetService;

        await test.step('Check Curated v2 card text', async () => {
          await expect(
            notEligiblePage.curatedV2Card,
            'Curated v2 card should display "No active onboardings" tag',
          ).toContainText('No active onboardings');
          await expect(
            notEligiblePage.curatedV2Card.getByRole('heading'),
            'Curated v2 card should display "Curated v2" heading',
          ).toHaveText('Curated v2');
          await expect(
            notEligiblePage.curatedV2Card,
            'Curated v2 card should display module description',
          ).toContainText(
            'Allow-listed bonded module for professional staking providers',
          );
        });

        await test.step('Check Curated v2 card buttons', async () => {
          await expect(
            notEligiblePage.curatedV2LearnMoreLink,
            '"Learn More" link should be visible',
          ).toBeVisible();
          await expect(
            notEligiblePage.createCmOperatorBtn,
            '"Create new NO" should not be visible for not eligible wallet',
          ).not.toBeVisible();
        });
      },
    );

    test(
      qase(
        7,
        'Should display correct text content in Become a Node Operator section',
      ),
      async ({ widgetService }) => {
        const { notEligiblePage } = widgetService;

        await test.step('Check heading text', async () => {
          await expect(
            notEligiblePage.mainContent.getByRole('heading', {
              name: 'Become a Node Operator',
              level: 2,
            }),
            'Section should display "Become a Node Operator" heading',
          ).toBeVisible();
        });

        await test.step('Check description text', async () => {
          await expect(
            notEligiblePage.mainContent,
            'Section should display CSM recommendation text',
          ).toContainText(
            "You don’t have any Node Operators yet. Start running validators easily through Lido's staking modules. We highly recommend the Community Staking Module (CSM) — it is permissionless, requires no whitelist, has a low bond requirement, and is the perfect starting point for solo stakers.",
          );
        });

        await test.step('Check "Get Started with CSM" button text', async () => {
          await expect(
            notEligiblePage.getStartedWithCsmBtn,
            '"Get Started with CSM" button should have correct label',
          ).toHaveText('Get Started with CSM');
        });
      },
    );

    test(
      qase(
        8,
        'Should open a new tab after click to "Learn More" in Curated v2 card',
      ),
      async ({ widgetService }) => {
        const { notEligiblePage } = widgetService;

        await test.step('Click "Learn More", check Matomo event and new tab URL', async () => {
          const [detailedPage] = await Promise.all([
            notEligiblePage.waitForPage(PAGE_WAIT_TIMEOUT),
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_validate_learn_more_cm',
            ),
            notEligiblePage.curatedV2LearnMoreLink.click(),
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
      qase(9, 'Should open CSM page after click to "Get Started with CSM"'),
      async ({ widgetService }) => {
        const { notEligiblePage } = widgetService;

        await test.step('Click "Get Started with CSM", check Matomo event and URL', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_validate_join_csm',
            ),
            notEligiblePage.getStartedWithCsmBtn.click(),
          ]);
          await expect(
            notEligiblePage.page,
            'CSM page should be opened',
          ).toHaveURL(/\/csm$/);
        });
      },
    );

    test(
      qase(13, 'Should disconnect wallet after click to "Disconnect"'),
      async ({ widgetService }) => {
        const { notEligiblePage, header } = widgetService;

        await test.step('Open wallet popover', async () => {
          await header.accountSection.click();
        });

        await test.step('Click "Disconnect" and check Matomo event', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_disconnect_wallet',
            ),
            notEligiblePage.disconnectBtn.click(),
          ]);
        });

        await test.step('Check "Connect wallet" button is visible after disconnect', async () => {
          await expect(
            header.connectWalletBtn,
            '"Connect wallet" button should be visible after disconnect',
          ).toBeVisible();
        });
      },
    );
  },
);
