import { expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter/playwright';
import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { Tags } from 'tests/shared/consts/common.const';
import { STAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { MatomoService } from 'tests/shared/services/matomo.service';
import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.EMPTY_OPERATOR_WITH_ALL_GATES.secretPhrase });

const OWN_ADDRESS = PRESETS.EMPTY_OPERATOR_WITH_ALL_GATES.address;
const CUSTOM_ADDRESS = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
const OPERATOR_NAME = 'Test Operator';
const OPERATOR_DESCRIPTION = 'Test description';

test.describe(
  ...suite({
    epic: EPIC.createOperator,
    feature: 'New operator',
    story: 'Curated operator transaction',
  }),
  () => {
    let snapshotId: string;
    let matomoEventService: MatomoService;

    test.beforeEach(async ({ evmNode, widgetConfig, widgetService }) => {
      matomoEventService = new MatomoService(widgetService.page, widgetConfig);
      snapshotId = await evmNode.snapshot();

      await test.step('Fund the account so it has ETH for gas', async () => {
        await evmNode.setBalance(OWN_ADDRESS, 100);
      });

      await test.step('Open creation wizard and choose operator type', async () => {
        await widgetService.createNodeOperatorPage.open();
        await widgetService.createNodeOperatorPage.step1.fillForm(
          OPERATOR_TYPE.CM_PTO,
        );
      });
    });

    test.afterEach(async ({ evmNode }) => {
      if (snapshotId) await evmNode.revert(snapshotId);
    });

    test(
      'Should create curated operator with own address as manager and rewards address',
      { tag: [Tags.smoke] },
      async ({ widgetService }) => {
        const { createNodeOperatorPage } = widgetService;

        await test.step('Fill addresses, name and description', async () => {
          await createNodeOperatorPage.step2.fillForm(OWN_ADDRESS, OWN_ADDRESS);
          await createNodeOperatorPage.step3.fillForm(
            OPERATOR_NAME,
            OPERATOR_DESCRIPTION,
          );
        });

        await test.step('Click "Create Node Operator" and check Matomo start event', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_submit_form_create_curated_operator_start',
            ),
            createNodeOperatorPage.step4.createButton.click(),
          ]);
        });

        await test.step('Confirm transaction and check Matomo success event', async () => {
          await widgetService.page.waitForSelector(
            'text=Creating Curated Node Operator',
            { timeout: STAGE_WAIT_TIMEOUT },
          );
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_submit_form_create_curated_operator_success',
              { timeout: STAGE_WAIT_TIMEOUT },
            ),
            widgetService.walletPage.confirmTx(),
          ]);
        });

        await test.step('Success message is shown', async () => {
          await expect(
            widgetService.page.getByTestId('successScreen'),
          ).toContainText('Congratulations!', { timeout: STAGE_WAIT_TIMEOUT });
        });
      },
    );

    test(
      qase(
        463,
        'Should create curated operator with custom manager and rewards address and send Matomo form events',
      ),
      async ({ widgetService }) => {
        const { createNodeOperatorPage } = widgetService;

        await test.step('Fill addresses, name and description', async () => {
          await createNodeOperatorPage.step2.fillForm(
            CUSTOM_ADDRESS,
            CUSTOM_ADDRESS,
          );
          await createNodeOperatorPage.step3.fillForm(
            OPERATOR_NAME,
            OPERATOR_DESCRIPTION,
          );
        });

        await test.step('Click "Create Node Operator" and check Matomo start event', async () => {
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_submit_form_create_curated_operator_start',
            ),
            createNodeOperatorPage.step4.createButton.click(),
          ]);
        });

        await test.step('Confirm transaction and check Matomo success event', async () => {
          await widgetService.page.waitForSelector(
            'text=Creating Curated Node Operator',
            { timeout: STAGE_WAIT_TIMEOUT },
          );
          await Promise.all([
            matomoEventService.waitForEvent(
              'e_n',
              'cm_widget_submit_form_create_curated_operator_success',
              { timeout: STAGE_WAIT_TIMEOUT },
            ),
            widgetService.walletPage.confirmTx(),
          ]);
        });

        await test.step('Success message is shown', async () => {
          await expect(
            widgetService.page.getByTestId('successScreen'),
          ).toContainText('Congratulations!', { timeout: STAGE_WAIT_TIMEOUT });
        });
      },
    );
  },
);
