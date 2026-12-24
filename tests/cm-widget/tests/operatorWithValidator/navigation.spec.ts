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
  { title: 'Submit new key', link: 'submitKeyLink', url: '/keys/submit' },
  { title: 'Delete key', link: 'deleteKeyLink', url: '/keys/delete' },
] as const;

const BOND_ACTIONS = [
  {
    title: 'Claim Bond & Rewards',
    link: 'claimBondButton',
    url: '/bond/claim',
    event: 'cm_widget_view_claim_bond_page',
  },
  {
    title: 'Add bond',
    link: 'addBondButton',
    url: '/bond/add',
    event: 'cm_widget_view_add_bond_page',
  },
] as const;

const SETTINGS_ROWS = [
  {
    title: 'Meta data',
    link: 'metadataLink',
    url: '/settings/metadata',
    event: 'cm_widget_view_settings_metadata_page',
  },
  {
    title: 'Rewards Address',
    link: 'rewardsAddressLink',
    url: '/settings/rewards-address',
    event: 'cm_widget_view_settings_rewards_address_page',
  },
  {
    title: 'Manager Address',
    link: 'managerAddressLink',
    url: '/settings/manager-address',
    event: 'cm_widget_view_settings_manager_address_page',
  },
] as const;

const DELETE_KEYS_CARDS = [
  { title: 'Exit', url: '/keys/delete?mode=exit' },
  { title: 'Eject', url: '/keys/delete?mode=eject' },
  { title: 'Remove', url: '/keys/delete?mode=remove' },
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
      },
    );

    test(
      qase(174, 'Should display Keys actions and navigate correctly'),
      async ({ widgetService }) => {
        const { keysPage, page } = widgetService;
        for (const { title, link, url } of KEYS_ACTIONS) {
          await test.step(`Navigate to "${title}"`, async () => {
            await navigation.navItem('Keys').click();
            await expect(
              keysPage[link],
              `"${title}" should be visible`,
            ).toBeVisible();
            await keysPage[link].click();
            await expect(page).toHaveURL(new RegExp(url));
          });
        }
      },
    );

    test(
      qase(175, 'Should display Bond & Rewards actions and navigate correctly'),
      async ({ widgetService }) => {
        const { bondRewardsPage, page } = widgetService;
        for (const { title, link, url, event } of BOND_ACTIONS) {
          await test.step(`Navigate to "${title}" and check Matomo event`, async () => {
            await navigation.navItem('Bond & Rewards').click();
            await expect(
              bondRewardsPage[link],
              `"${title}" should be visible`,
            ).toBeVisible();
            await Promise.all([
              matomoEventService.waitForEvent('e_n', event),
              bondRewardsPage[link].click(),
            ]);
            await expect(page).toHaveURL(new RegExp(url));
          });
        }
      },
    );

    test(
      qase(176, 'Should display Settings rows and navigate correctly'),
      async ({ widgetService }) => {
        const { settingsPage, page } = widgetService;
        for (const { title, link, url, event } of SETTINGS_ROWS) {
          await test.step(`Navigate to "${title}" and check Matomo event`, async () => {
            await navigation.navItem('Settings').click();
            await expect(
              settingsPage[link],
              `"${title}" should be visible`,
            ).toBeVisible();
            await Promise.all([
              matomoEventService.waitForEvent('e_n', event),
              settingsPage[link].click(),
            ]);
            await expect(page).toHaveURL(new RegExp(url));
          });
        }
      },
    );

    test(
      qase(179, 'Should display Delete keys cards and navigate correctly'),
      async ({ widgetService }) => {
        await test.step('Open Delete keys page', async () => {
          await navigation.navItem('Keys').click();
          await widgetService.keysPage.deleteKeyLink.click();
          await widgetService.page.waitForURL(/\/keys\/delete/);
        });

        await test.step('All Delete keys cards are visible', async () => {
          for (const { title } of DELETE_KEYS_CARDS) {
            await expect(
              navigation.deleteKeysCard(title),
              `"${title}" card should be visible`,
            ).toBeVisible();
          }
        });

        for (const { title, url } of DELETE_KEYS_CARDS) {
          await test.step(`Navigate to "${title}" on click`, async () => {
            await navigation.deleteKeysCard(title).click();
            await expect(widgetService.page).toHaveURL(
              (u) => `${u.pathname}${u.search}` === url,
            );
          });
        }
      },
    );

    test(
      qase(
        177,
        'Should display Operator Group link in dashboard header and navigate to My Operators page',
      ),
      async ({ widgetService }) => {
        const { operatorGroupLink } = widgetService.dashboardPage;

        await test.step('Operator Group link is visible', async () => {
          await expect(operatorGroupLink).toBeVisible();
        });

        await test.step('Operator Group link has correct text', async () => {
          await expect(operatorGroupLink).toContainText(/Operator Group #\d+/);
        });

        await test.step('Navigate to My Operators page on click', async () => {
          await operatorGroupLink.click();
          await expect(widgetService.page).toHaveURL(/\/operators/);
        });
      },
    );
  },
);
