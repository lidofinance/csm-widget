import { expect } from '@playwright/test';
import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { TokenSymbol } from 'tests/shared/consts/common.const';
import { KeysPage } from 'tests/csm-widget/pages';
import { TxModal } from 'tests/csm-widget/pages/elements/common/element.txProgressModal';
import { LOW_TIMEOUT } from 'tests/shared/consts/timeouts';
import { OFAC_MODAL_TEXT } from 'tests/shared/consts/texts.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.keys,
    // spans Submit keys and Remove keys, so it belongs to the epic itself
    feature: null,
    story: 'Address blacklist',
  }),
  async () => {
    let txModal: TxModal;

    test.beforeAll(async ({ widgetService }) => {
      await widgetService.page.goto('/?survey-setup=1&ics-apply=1');
      txModal = new TxModal(widgetService.page);

      await widgetService.mockValidationAddressRequest();
    });

    test.afterAll(async ({ widgetService }) => {
      await widgetService.page.unrouteAll();
    });

    test(
      qase(289, 'Should open access denied modal after added 1 key'),
      async ({ widgetService, keysGeneratorService }) => {
        await test.step('Submit keys', async () => {
          const keysPage = new KeysPage(widgetService.page);
          await keysPage.submitPage.open();

          const keys = keysGeneratorService.generateKeys();

          await keysPage.submitPage.selectBondToken(TokenSymbol.ETH);
          await keysPage.submitPage.fillKeys(keys);
          await keysPage.submitPage.page.waitForTimeout(LOW_TIMEOUT);
          await keysPage.submitPage.confirmKeysReady.click();
          await keysPage.submitPage.submitKeysButton.click();
        });

        await test.step('Check the warning OFAC modal', async () => {
          await expect(txModal.modal).toContainText(OFAC_MODAL_TEXT);
        });
      },
    );

    test(
      qase(290, 'Should open access denied modal after remove key'),
      async ({ widgetService, forkActionService }) => {
        const keysPage = widgetService.keysPage;

        await test.step('Set up: add a non-deposited key to remove', async () => {
          await forkActionService.addKeys(
            PRESETS.FULL_OPERATOR.noId as number,
            1,
          );
        });

        await keysPage.removePage.open();

        await test.step('Select and remove key', async () => {
          await keysPage.removePage.keyCheckbox.first().click();
          await keysPage.removePage.removeKeysButton.click();
        });

        await test.step('Check the warning OFAC modal', async () => {
          await expect(txModal.modal).toContainText(OFAC_MODAL_TEXT);
        });
      },
    );
  },
);
