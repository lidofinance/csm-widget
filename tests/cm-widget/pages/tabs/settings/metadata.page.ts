import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';

export class MetadataPage extends BasePage {
  form: Locator;
  nameInput: Locator;
  descriptionInput: Locator;
  inputError: Locator;
  saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.form = this.page.getByTestId('metadataForm');
    this.nameInput = this.form.getByLabel('Name', { exact: true });
    this.descriptionInput = this.form.getByLabel('Description', {
      exact: true,
    });
    this.inputError = this.form.getByTestId('inputMessageError');
    this.saveButton = this.form.getByRole('button', { name: 'Update' });
  }

  async open() {
    await test.step('Open Metadata settings page', async () => {
      await this.openWithRetry('/settings/metadata', this.form);
    });
  }
}
