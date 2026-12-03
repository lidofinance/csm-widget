import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { test } from '../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { NavBlockElement } from 'tests/shared/pages/elements';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';
import { MatomoService } from 'tests/shared/services/matomo.service';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

const SIDEBAR_ITEMS = [
  { name: 'Dashboard', url: '/' },
  { name: 'Create Operator', url: '/create' },
  { name: 'Keys', url: '/keys' },
  { name: 'Bond & Rewards', url: '/bond' },
  { name: 'Settings', url: '/settings' },
  { name: 'My Operators', url: '/operators' },
];

const KEYS_ACTIONS = [
  { title: 'Submit new key', url: '/keys/submit' },
  { title: 'Delete key', url: '/keys/delete' },
];

const BOND_ACTIONS = [
  {
    title: 'Add bond',
    url: '/bond/add',
    event: 'cm_widget_view_add_bond_page',
  },
  {
    title: 'Claim Bond & Rewards',
    url: '/bond/claim',
    event: 'cm_widget_view_claim_bond_page',
  },
];

const SETTINGS_PAGES = [
  {
    url: '/settings/metadata',
    event: 'cm_widget_view_settings_metadata_page',
  },
  {
    url: '/settings',
    event: 'cm_widget_view_settings_roles_page',
  },
  {
    url: '/settings/inbox',
    event: 'cm_widget_view_inbox_requests_page',
  },
];

const DELETE_KEYS_CARDS = [
  { title: 'Exit', mode: 'exit' },
  { title: 'Eject', mode: 'eject' },
  { title: 'Remove', mode: 'remove' },
];

test.describe(
  ...suite({
    epic: EPIC.navigation,
    story: 'Operator with validator',
  }),
  () => {
    let navigation: NavBlockElement;
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ widgetConfig, widgetService }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
      await widgetService.dashboardPage.open();
      navigation = widgetService.navBlockElement;
    });

    test(
      qase(173, 'Should display all sidebar nav items and navigate correctly'),
      async ({ widgetService }) => {
        await test.step('All nav items are visible', async () => {
          for (const { name } of SIDEBAR_ITEMS) {
            await expect(
              navigation.navItem(name),
              `"${name}" should be visible`,
            ).toBeVisible();
          }
        });

        for (const { name, url } of SIDEBAR_ITEMS) {
          await test.step(`Navigate to "${name}"`, async () => {
            await navigation.navItem(name).click();
            await expect(widgetService.page).toHaveURL(new RegExp(url));
          });
        }

        await test.step('My Operators shows the group', async () => {
          await expect(widgetService.groupPage.groupSection).toBeVisible();
        });
      },
    );

    test(
      qase(174, 'Should display Keys tabs and navigate correctly'),
      async ({ widgetService }) => {
        const { page } = widgetService;
        await navigation.navItem('Keys').click();
        await expect(page).toHaveURL(/\/keys$/);

        await test.step('All Keys hub actions are visible', async () => {
          for (const { title } of KEYS_ACTIONS) {
            await expect(
              page.getByRole('link', { name: title }),
              `"${title}" action should be visible`,
            ).toBeVisible();
          }
        });

        for (const { title, url } of KEYS_ACTIONS) {
          await test.step(`Navigate to "${title}" action`, async () => {
            await page.getByRole('link', { name: title }).click();
            await expect(page).toHaveURL(new RegExp(url));
            await navigation.navItem('Keys').click();
            await expect(page).toHaveURL(/\/keys$/);
          });
        }
      },
    );

    test(
      qase(175, 'Should display Bond & Rewards hub and navigate to actions'),
      async ({ widgetService }) => {
        const { hub } = widgetService.bondRewardsPage;

        await Promise.all([
          matomoEventService.waitForEvent(
            'e_n',
            'cm_widget_view_bond_rewards_page',
          ),
          navigation.navItem('Bond & Rewards').click(),
        ]);
        await expect(widgetService.page).toHaveURL(/\/bond$/);

        await test.step('Hub actions are visible', async () => {
          await expect(hub.claimButton).toBeVisible();
          await expect(hub.addBondButton).toBeVisible();
        });

        for (const { title, url, event } of BOND_ACTIONS) {
          await test.step(`Navigate to "${title}" and check Matomo event`, async () => {
            const button =
              url === '/bond/add' ? hub.addBondButton : hub.claimButton;
            await Promise.all([
              matomoEventService.waitForEvent('e_n', event),
              button.click(),
            ]);
            await expect(widgetService.page).toHaveURL(new RegExp(url));
            await widgetService.page.goBack();
            await expect(hub.claimButton).toBeVisible();
          });
        }

        await test.step('Legacy rewards history url redirects to hub', async () => {
          await widgetService.page.goto('/bond/rewards-history');
          await expect(widgetService.page).toHaveURL(/\/bond$/);
        });
      },
    );

    test(
      qase(176, 'Should display Settings hub and navigate to sub-pages'),
      async ({ widgetService }) => {
        await navigation.navItem('Settings').click();
        await widgetService.page.waitForURL(/\/settings$/);

        for (const { url, event } of SETTINGS_PAGES) {
          await test.step(`Open ${url} and check Matomo event`, async () => {
            await Promise.all([
              matomoEventService.waitForEvent('e_n', event),
              widgetService.page.goto(url),
            ]);
            await expect(widgetService.page).toHaveURL(new RegExp(`${url}$`));
          });
        }
      },
    );

    test(
      qase(
        178,
        'Should reach metadata page from dashboard header Settings link',
      ),
      async ({ widgetService }) => {
        const { settingsLink } = widgetService.dashboardPage.operatorHeader;

        await test.step('Settings link is visible', async () => {
          await expect(settingsLink).toBeVisible();
        });

        await test.step('Navigate to settings on click', async () => {
          await settingsLink.click();
          await expect(widgetService.page).toHaveURL(/\/settings$/);
        });

        await test.step('Open metadata page from settings hub', async () => {
          await widgetService.page.getByTestId('metadataRow').click();
          await expect(widgetService.page).toHaveURL(/\/settings\/metadata/);
        });
      },
    );

    test(
      qase(179, 'Should display Delete keys cards and navigate correctly'),
      async ({ widgetService }) => {
        await navigation.navItem('Keys').click();
        await widgetService.page
          .getByRole('link', { name: 'Delete key' })
          .click();
        await expect(widgetService.page).toHaveURL(/\/keys\/delete/);

        await test.step('All Delete keys cards are visible', async () => {
          for (const { title } of DELETE_KEYS_CARDS) {
            await expect(
              navigation.deleteKeysCard(title),
              `"${title}" card should be visible`,
            ).toBeVisible();
          }
        });

        for (const { title, mode } of DELETE_KEYS_CARDS) {
          await test.step(`Navigate to "${title}" on click`, async () => {
            await navigation.deleteKeysCard(title).click();
            await expect(widgetService.page).toHaveURL(
              new RegExp(`/keys/delete\\?mode=${mode}`),
            );
          });
        }
      },
    );

    test(
      qase(
        177,
        'Should display Operator Group link in dashboard header and navigate to group page',
      ),
      async ({ widgetService }) => {
        const { operatorGroupLink } =
          widgetService.dashboardPage.operatorHeader;

        await test.step('Operator Group link is visible', async () => {
          await expect(operatorGroupLink).toBeVisible();
        });

        await test.step('Operator Group link has correct text', async () => {
          await expect(operatorGroupLink).toContainText(
            /(Operator Group #\d+|\(#\d+\))/,
          );
        });

        await test.step('Navigate to My Operators on click', async () => {
          await operatorGroupLink.click();
          await expect(widgetService.page).toHaveURL('/operators');
        });
      },
    );
  },
);
