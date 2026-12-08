import { Locator, Page, test } from '@playwright/test';
import { BasePage } from 'tests/shared/pages/base.page';

export class ClaimIdvtcPage extends BasePage {
  page: Page;
  formTitle: Locator;
  parameterChanges: Locator;
  viewFullListButton: Locator;
  parameterChangesModal: Locator;
  claimButton: Locator;
  confirmModal: Locator;
  confirmContinueButton: Locator;
  dkgRequiredCard: Locator;
  dkgUploadFilesButton: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.formTitle = this.page.getByTestId('formTitle');
    this.parameterChanges = this.page.getByTestId('claimChanges');
    this.viewFullListButton =
      this.parameterChanges.getByTestId('viewFullListButton');
    this.parameterChangesModal = this.page.getByTestId('parameterChangesModal');
    this.claimButton = this.page.getByRole('button', {
      name: 'Claim operator type',
    });
    this.confirmModal = this.page.locator('div[role="dialog"]', {
      hasText: 'You are claiming the Identified DVT Cluster operator type',
    });
    this.confirmContinueButton = this.confirmModal.getByRole('button', {
      name: 'Continue',
    });
    this.dkgRequiredCard = this.page.getByTestId('dkgRequiredCard');
    this.dkgUploadFilesButton = this.dkgRequiredCard.getByRole('button', {
      name: 'Upload files',
    });
  }

  async open() {
    await test.step('Open the IDVTC claim page', async () => {
      await this.openWithRetry('/type/idvtc-claim', this.claimButton);
    });
  }

  async expandParameterChanges() {
    await test.step('Open the full parameter list', async () => {
      await this.viewFullListButton.click();
      await this.parameterChangesModal.waitFor({ state: 'visible' });
    });
  }

  getColumn(title: string): Locator {
    return this.parameterChangesModal.getByText(title, { exact: true });
  }

  getParameter(title: string): Locator {
    return this.parameterChangesModal
      .getByTestId('parameterTitle')
      .filter({ hasText: title });
  }
}
