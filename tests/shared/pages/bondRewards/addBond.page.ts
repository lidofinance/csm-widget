import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../base.page';
import { TOKENS } from '@lidofinance/lido-csm-sdk';

export class AddBondPage extends BasePage {
  form: Locator;

  // Bond stats card and the notice above/below the form
  excessBond: Locator;
  excessBondValue: Locator;
  formInfoText: Locator;

  // Enter token amount
  amountInput: Locator;
  inputError: Locator;
  maxBtn: Locator;

  // Aside
  addBondButton: Locator;
  balanceWillReceive: Locator;
  exchangeRate: Locator;
  exchangeRateValue: Locator;

  constructor(public page: Page) {
    super(page);
    this.form = this.page.getByTestId('addBondForm');

    this.excessBond = this.page.getByTestId('excessBondStat');
    // FormatToken of the amount; the USD line is FormatPrice without this testid
    this.excessBondValue = this.excessBond.getByTestId('tokenAmount');
    this.formInfoText = this.page.getByTestId('formInfoText');

    this.amountInput = this.form.getByTestId('amountInput');
    this.inputError = this.form.getByTestId('inputMessageError');
    this.maxBtn = this.form.getByTestId('maxBtn');

    this.addBondButton = this.form.getByRole('button', { name: 'Add bond' });
    this.balanceWillReceive = this.form.getByTestId('balanceWillReceive');
    this.exchangeRate = this.form.getByTestId('exchangeRate');
    this.exchangeRateValue = this.form.getByTestId('exchangeRateValue');
  }

  async open() {
    await test.step('Open the Bond & Rewards page', async () => {
      await this.openWithRetry('/bond/add', this.excessBondValue);
    });
  }

  async selectBondToken(symbol: TOKENS) {
    await test.step(`Select ${symbol} bond token`, async () => {
      await this.form.getByTestId('tokenSelectTrigger').click();
      // the options panel is portaled to <body>, outside the form
      await this.page
        .getByTestId('tokenSelectPanel')
        .getByTestId(`tokenOption-${symbol}`)
        .click();
    });
  }
}
