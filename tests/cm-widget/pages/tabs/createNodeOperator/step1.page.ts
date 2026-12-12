import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';
import { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';
import { OPERATOR_TYPE_METADATA } from '../../../../shared/consts/operatorTypes.const';

export class GateCard {
  card: Locator;
  input: Locator;
  title: Locator;
  description: Locator;
  checkIcon: Locator;

  constructor(
    public form: Locator,
    public shortName: string,
  ) {
    // Keep in sync with getGateCardTestId: testids replace '+' in
    // metadata.short with 'Plus' (e.g. 'IODC+' -> 'gateCardIODCPlus').
    this.card = this.form.getByTestId(
      `gateCard${this.shortName.replace(/\+/g, 'Plus')}`,
    );
    this.input = this.card;

    this.title = this.card.getByTestId('gateCardTitle');
    this.description = this.card.getByTestId('gateCardDescription');
    this.checkIcon = this.card.locator('[data-selected] svg');
  }

  async click() {
    await this.card.click();
  }
}

export class CreateOperatorStep1Page extends BasePage {
  stepTrackText: Locator;
  stepTitle: Locator;
  stepDescription: Locator;
  continueButton: Locator;

  constructor(
    page: Page,
    public form: Locator,
  ) {
    super(page);
    this.stepTrackText = this.page
      .getByTestId('curatedOperatorHeader')
      .getByTestId('stepTrackText');
    this.stepTitle = this.page
      .getByTestId('curatedOperatorHeader')
      .getByTestId('stepTitle');
    this.stepDescription = this.page
      .getByTestId('curatedOperatorHeader')
      .getByTestId('stepDescription');
    this.continueButton = this.form.getByRole('button', { name: 'Continue' });
  }

  getGateInput(type: OPERATOR_TYPE) {
    const shortName = OPERATOR_TYPE_METADATA[type].short;
    return new GateCard(this.form, shortName);
  }

  async fillForm(type: OPERATOR_TYPE) {
    await test.step(`Select operator type: ${type}`, async () => {
      const gateInput = this.getGateInput(type);
      await gateInput.click();
      await this.continueButton.click();
    });
  }
}
