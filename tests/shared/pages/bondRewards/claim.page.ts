import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../base.page';
import { TOKENS } from '@lidofinance/lido-csm-sdk';

export class ClaimPage extends BasePage {
  form: Locator;

  // Bond stats card above the form
  rewardsBalanceCard: Locator;
  rewardsBalanceValue: Locator;
  bondBalanceCard: Locator;
  bondBalanceValue: Locator;
  lockedBondRow: Locator;
  pendingToSplitRow: Locator;
  debtBondRow: Locator;

  rewardsBalanceCardInfoIcon: Locator;
  bondBalanceCardInfoIcon: Locator;
  lockedBondRowInfoIcon: Locator;
  splittersChipInfoIcon: Locator;

  // Claim option
  claimOptionSection: Locator;
  splittersChip: Locator;

  // Token select
  tokenButtons: Locator;
  tokenSelectPanel: Locator;
  ethNote: Locator;

  // Enter token amount
  amountInput: Locator;
  validationInputTooltip: Locator;
  maxBtn: Locator;

  // Submit buttons (text depends on option and token)
  claimButton: Locator;
  requestWithdrawalButton: Locator;
  claimRewardsToBondButton: Locator;
  compensateButton: Locator;

  // Shown instead of the form when there is nothing to claim
  claimEmptyState: Locator;

  // Aside
  claimBondFormInfo: Locator;
  claimBondFormInfoTitle: Locator;
  willReceiveAmount: Locator;
  bondDecreaseRow: Locator;

  splittersAccordion: Locator;
  splittersSummary: Locator;
  splittersTotalAmount: Locator;
  splitterRecipient: Locator;

  constructor(public page: Page) {
    super(page);
    this.form = this.page.getByTestId('claimBondForm');

    this.rewardsBalanceCard = this.page.getByTestId('rewardsStat');
    this.rewardsBalanceValue =
      this.rewardsBalanceCard.getByTestId('tokenAmount');
    this.bondBalanceCard = this.page.getByTestId('excessBondStat');
    this.bondBalanceValue = this.bondBalanceCard.getByTestId('tokenAmount');
    this.lockedBondRow = this.page.getByTestId('lockedBondRow');
    this.pendingToSplitRow = this.page.getByTestId('pendingToSplitBondRow');
    this.debtBondRow = this.page.getByTestId('debtBondRow');

    this.splittersChip = this.page.getByTestId('splittersChip');
    this.rewardsBalanceCardInfoIcon =
      this.rewardsBalanceCard.getByTestId('iconTooltip');
    this.bondBalanceCardInfoIcon =
      this.bondBalanceCard.getByTestId('iconTooltip');
    this.lockedBondRowInfoIcon = this.lockedBondRow.getByTestId('iconTooltip');
    this.splittersChipInfoIcon = this.splittersChip.getByTestId('iconTooltip');

    this.claimOptionSection = this.form.getByRole('tablist', {
      name: 'Select claiming option',
    });

    this.tokenButtons = this.form.getByTestId('tokenSelectTrigger');
    // the options panel is portaled to <body>, outside the form
    this.tokenSelectPanel = this.page.getByTestId('tokenSelectPanel');
    this.ethNote = this.form.getByTestId('ethNote');

    this.amountInput = this.form.getByTestId('amountInput');
    this.validationInputTooltip = this.form.getByTestId('inputMessageError');
    this.maxBtn = this.form.getByTestId('maxBtn');

    this.claimButton = this.form.getByRole('button', {
      name: 'Claim',
      exact: true,
    });
    this.requestWithdrawalButton = this.form.getByRole('button', {
      name: 'Request withdrawal',
      exact: true,
    });
    this.claimRewardsToBondButton = this.form.getByRole('button', {
      name: 'Claim rewards to the Bond balance',
      exact: true,
    });
    this.compensateButton = this.form.getByRole('button', {
      name: 'Compensate',
      exact: true,
    });

    this.claimEmptyState = this.page.getByTestId('claimEmptyState');

    this.claimBondFormInfo = this.form.getByTestId('claimBondFormInfo');
    this.claimBondFormInfoTitle = this.claimBondFormInfo.getByTestId(
      'claimBondFormInfoTitle',
    );
    this.willReceiveAmount =
      this.claimBondFormInfoTitle.getByTestId('tokenAmount');
    this.bondDecreaseRow = this.form.getByTestId('bondDecreaseRow');

    this.splittersAccordion =
      this.claimBondFormInfo.getByTestId('splittersAccordion');
    this.splittersSummary =
      this.claimBondFormInfo.getByTestId('splittersSummary');
    this.splittersTotalAmount = this.claimBondFormInfo.getByTestId(
      'splittersTotalAmount',
    );
    this.splitterRecipient =
      this.claimBondFormInfo.getByTestId('splitterRecipient');
  }

  async open() {
    await test.step('Open the Claim page', async () => {
      await this.openWithRetry('/bond/claim', this.rewardsBalanceValue);
    });
  }

  /** Option in the token dropdown; open it first with `openTokenSelect` */
  getTokenCardBySymbol(symbol: TOKENS) {
    return this.tokenSelectPanel.getByTestId(`tokenOption-${symbol}`);
  }

  async openTokenSelect() {
    if (!(await this.tokenSelectPanel.isVisible())) {
      await this.tokenButtons.click();
    }
    await this.tokenSelectPanel.waitFor({ state: 'visible' });
  }

  async selectBondToken(symbol: TOKENS) {
    return test.step(`Choose ${symbol} token for claim`, async () => {
      await this.openTokenSelect();
      await this.getTokenCardBySymbol(symbol).click();
    });
  }

  /** Option label is "<amount> <token>", parseFloat reads the amount */
  async getBalanceByToken(symbol: TOKENS) {
    return test.step(`Read ${symbol} amount available to claim`, async () => {
      await this.openTokenSelect();
      const label =
        this.getTokenCardBySymbol(symbol).getByTestId('tokenOptionLabel');
      const text = await this.waitForTextContent(label);
      await this.page.keyboard.press('Escape');
      return text;
    });
  }

  getClaimOption(option: string) {
    return this.form.getByTestId(`claimOption-${option}`);
  }

  getClaimOptionLabel(option: string) {
    return this.getClaimOption(option).getByTestId('claimOptionLabel');
  }

  getClaimOptionDescription(option: string) {
    return this.getClaimOption(option).getByTestId('claimOptionDescription');
  }

  async selectClaimOption(option: string) {
    return test.step(`Select claim option: ${option}`, async () => {
      await this.getClaimOption(option).click();
    });
  }
}
