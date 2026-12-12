import { expect } from '@playwright/test';
import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { TxModal } from 'tests/csm-widget/pages/elements/common/element.txProgressModal';
import { TOKENS } from '@lidofinance/lido-csm-sdk';
import { OFAC_MODAL_TEXT } from 'tests/shared/consts/texts.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.bondRewards,
    // spans Add bond and Claim, so it belongs to the epic itself
    feature: null,
    story: 'Address blacklist',
  }),
  async () => {
    let snapshotId: string;
    let txModal: TxModal;

    test.beforeAll(async ({ csmSDK, forkActionService, widgetService }) => {
      snapshotId = await csmSDK.evmSnapshot();
      await widgetService.page.goto('/?survey-setup=1&ics-apply=1');
      txModal = new TxModal(widgetService.page);

      await test.step('Set up: add excess bond to have something to claim', async () => {
        const noId = await widgetService.extractNodeOperatorId();
        await forkActionService.addBond(noId, '1');
      });

      await widgetService.mockValidationAddressRequest();
    });

    test.afterAll(async ({ csmSDK, widgetService }) => {
      await widgetService.page.unrouteAll();
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test(
      qase(285, `Should open access denied modal after add bond`),
      async ({ widgetService }) => {
        const bondRewardsPage = widgetService.bondRewardsPage;
        await bondRewardsPage.addBond.open();

        const tokenName = TOKENS.eth;
        await test.step(`Choose ${tokenName} symbol for bond`, async () => {
          await bondRewardsPage.addBond.selectBondToken(tokenName);
        });

        await test.step('Fill bond amount and submit', async () => {
          await bondRewardsPage.addBond.amountInput.fill('0.0001');
          await bondRewardsPage.addBond.addBondButton.click();
        });
        await test.step('Check the warning OFAC modal', async () => {
          await expect(txModal.modal).toContainText(OFAC_MODAL_TEXT);
        });
      },
    );

    test(
      qase(286, `Should open access denied modal after claim`),
      async ({ widgetService }) => {
        const bondRewardsPage = widgetService.bondRewardsPage;
        await bondRewardsPage.claim.open();

        const claimAmount = '0.0003';

        await test.step('Fill claim amount and submit', async () => {
          await bondRewardsPage.claim.selectBondToken(TOKENS.eth);
          await bondRewardsPage.claim.amountInput.fill(claimAmount);
          await bondRewardsPage.claim.requestWithdrawalButton.click();
        });

        await test.step('Check the warning OFAC modal', async () => {
          await expect(txModal.modal).toContainText(OFAC_MODAL_TEXT);
        });
      },
    );
  },
);
