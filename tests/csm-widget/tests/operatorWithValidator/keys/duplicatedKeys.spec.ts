import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { KeysPage } from 'tests/csm-widget/pages';
import { TokenSymbol } from 'tests/shared/consts/common.const';
import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { KeysGeneratorService } from 'tests/shared/services/keysGenerator.service';
import { RPC_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.keys,
    feature: 'Submit keys',
    story: 'Duplicated keys',
  }),
  async () => {
    let keysPage: KeysPage;
    let keysGeneratorService: KeysGeneratorService;

    test.beforeEach(
      async ({ widgetService, keysGeneratorService: keysGenerator }) => {
        keysPage = new KeysPage(widgetService.page);
        await widgetService.setFeatureFlag(
          'disableDepositDataSignatureValidation',
          true,
        );
        await keysPage.submitPage.open();
        keysGeneratorService = keysGenerator;
      },
    );

    test.afterAll(async ({ widgetService }) => {
      await widgetService.setFeatureFlag(
        'disableDepositDataSignatureValidation',
        false,
      );
    });

    test(qase(18, 'Should failed if uploaded duplicate keys'), async () => {
      const duplicatedKey = keysGeneratorService.generateKeys();
      await keysPage.submitPage.fillKeys([...duplicatedKey, ...duplicatedKey]);
      await expect(keysPage.submitPage.validationInputError).toContainText(
        'Invalid deposit data',
      );
      await keysPage.submitPage.selectTab('Parsed');
      await expect(keysPage.submitPage.depositDataRow).toHaveCount(2);
      for (const row of await keysPage.submitPage.depositDataRow.all()) {
        await expect(row.getByTestId('deposit-data-error')).toHaveText(
          'pubkey is duplicated in deposit data',
        );
      }
    });

    test(
      qase(388, 'Should failed if uploaded deposit data with existing pubkey'),
      async () => {
        const duplicatedKey = keysGeneratorService.generateKeys();
        duplicatedKey[0].pubkey =
          'aac44a76a4b3414e01105ef07861771c5e5c7f91c556b4b8bb6b07258ade39efdf673cbe0277d091cbade43196a7c9de';
        await keysPage.submitPage.fillKeys(duplicatedKey);
        await expect(keysPage.submitPage.validationInputError).toContainText(
          'Invalid deposit data',
        );
        await keysPage.submitPage.selectTab('Parsed');
        await expect(keysPage.submitPage.depositDataRow).toHaveCount(1);
        for (const row of await keysPage.submitPage.depositDataRow.all()) {
          await expect(row.getByTestId('deposit-data-error')).toContainText(
            'pubkey already exists as a validator on CL',
          );
        }
      },
    );

    test(
      qase(
        332,
        'Should not display duplicate error if previous tx was canceled',
      ),
      async ({ widgetService }) => {
        const duplicatedKey = keysGeneratorService.generateKeys();

        await keysPage.submitPage.submitKeys(duplicatedKey, TokenSymbol.ETH);
        await widgetService.walletPage.cancelTx();
        await keysPage.submitPage.open();

        await keysPage.submitPage.fillKeys(duplicatedKey);

        await expect(
          keysPage.submitPage.validationInputError,
        ).not.toBeVisible();
      },
    );

    test(
      qase(389, 'Should display error if key in cache'),
      async ({ widgetService }) => {
        const duplicatedKey = keysGeneratorService.generateKeys();
        await widgetService.keysPage.setStorageData(
          'lido-keys-cache-560048',
          JSON.stringify({
            [duplicatedKey[0].pubkey]: { ts: Date.now(), confirmed: true },
          }),
        );

        await keysPage.submitPage.fillKeys(duplicatedKey);

        await expect(keysPage.submitPage.validationInputError).toContainText(
          'Invalid deposit data',
        );
        await keysPage.submitPage.selectTab('Parsed');
        await expect(keysPage.submitPage.depositDataRow).toHaveCount(1);
        for (const row of await keysPage.submitPage.depositDataRow.all()) {
          await expect(row.getByTestId('deposit-data-error')).toHaveText(
            'pubkey already submitted',
          );
        }
      },
    );

    test(
      qase(390, 'Should not display error if key in cache oldest than 2 weeks'),
      async ({ widgetService }) => {
        const duplicatedKey = keysGeneratorService.generateKeys();
        await widgetService.keysPage.setStorageData(
          'lido-keys-cache-560048',
          JSON.stringify({
            [duplicatedKey[0].pubkey]: {
              ts: Date.now() - 15 * 24 * 60 * 60 * 1000,
              confirmed: true,
            },
          }),
        );

        await keysPage.submitPage.fillKeys(duplicatedKey);

        await expect(keysPage.submitPage.validationInputError).toBeHidden();
      },
    );

    // So flakines tests, need to investigate why it fails sometimes, but works fine on local machine
    test.skip(
      qase(391, 'Should display error if key already submitted'),
      async ({ widgetService, csmSDK }) => {
        const duplicatedKey = keysGeneratorService.generateKeys();
        const nodeOperatorId = await widgetService.extractNodeOperatorId();

        const allKeys = await csmSDK.getAllKeys(BigInt(nodeOperatorId));
        duplicatedKey[0].pubkey = allKeys[0];
        await keysPage.submitPage.fillKeys(duplicatedKey);

        await expect(keysPage.submitPage.validationInputError).toContainText(
          'Invalid deposit data',
          { timeout: RPC_WAIT_TIMEOUT },
        );
        await keysPage.submitPage.selectTab('Parsed');
        await expect(keysPage.submitPage.depositDataRow).toHaveCount(1);
        for (const row of await keysPage.submitPage.depositDataRow.all()) {
          await expect(row.getByTestId('deposit-data-error')).toContainText(
            'pubkey was previously submitted',
          );
        }
      },
    );
  },
);
