import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';

export class CreateOperatorStep3Page extends BasePage {
  stepTrackText: Locator;
  stepTitle: Locator;
  backButton: Locator;
  continueButton: Locator;

  nameInput: Locator;
  nameContainer: Locator;
  nameError: Locator;

  descriptionInput: Locator;
  descriptionContainer: Locator;
  descriptionError: Locator;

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
    this.backButton = this.form.getByRole('button', { name: 'Back' });
    this.continueButton = this.form.getByRole('button', { name: 'Continue' });

    this.nameInput = this.form.locator('input[name="name"]');
    this.nameContainer = this.form.locator(
      'xpath=.//input[@name="name"]/ancestor::div[.//label[@for=//input[@name="name"]/@id]][1]',
    );
    this.nameError = this.nameContainer.getByTestId('inputMessageError');

    this.descriptionInput = this.form.locator('input[name="description"]');
    this.descriptionContainer = this.form.locator(
      'xpath=.//input[@name="description"]/ancestor::div[.//label[@for=//input[@name="description"]/@id]][1]',
    );
    this.descriptionError =
      this.descriptionContainer.getByTestId('inputMessageError');
  }

  async fillForm(name = 'Test Operator', description = 'Test description') {
    await test.step('Fill step 3 with valid name and description', async () => {
      await this.nameInput.fill(name);
      await this.descriptionInput.fill(description);
      await this.continueButton.click();
    });
  }
}
