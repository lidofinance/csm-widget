import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';

export class CreateOperatorStep2Page extends BasePage {
  stepTrackText: Locator;
  stepTitle: Locator;
  stepDescription: Locator;
  stepHeader: Locator;
  backButton: Locator;
  continueButton: Locator;

  managerAddressInput: Locator;
  managerAddressContainer: Locator;
  managerAddressError: Locator;
  managerAddressConnectedButton: Locator;
  managerAddressTooltipIcon: Locator;
  managerAddressOwnerChip: Locator;

  rewardAddressInput: Locator;
  rewardAddressContainer: Locator;
  rewardAddressError: Locator;
  rewardAddressConnectedButton: Locator;
  rewardAddressTooltipIcon: Locator;

  constructor(
    page: Page,
    public form: Locator,
  ) {
    super(page);
    this.stepHeader = this.page.getByTestId('curatedOperatorHeader');
    this.stepTrackText = this.stepHeader.getByTestId('stepTrackText');
    this.stepTitle = this.stepHeader.getByTestId('stepTitle');
    this.stepDescription = this.stepHeader.getByTestId('stepDescription');
    this.backButton = this.form.getByRole('button', { name: 'Back' });
    this.continueButton = this.form.getByRole('button', { name: 'Continue' });

    this.managerAddressInput = this.form.locator(
      'input[name="managerAddress"]',
    );
    this.managerAddressContainer = this.form.locator(
      'xpath=.//input[@name="managerAddress"]/ancestor::div[.//label[@for=//input[@name="managerAddress"]/@id]][1]',
    );
    this.managerAddressError =
      this.managerAddressContainer.getByTestId('inputMessageError');
    this.managerAddressConnectedButton = this.managerAddressContainer.getByRole(
      'button',
      { name: 'Use connected' },
    );
    this.managerAddressTooltipIcon = this.managerAddressContainer.getByRole(
      'img',
      {
        name: 'More info',
      },
    );
    this.managerAddressOwnerChip =
      this.managerAddressContainer.getByTestId('ownerChip');

    this.rewardAddressInput = this.form.locator('input[name="rewardAddress"]');
    this.rewardAddressContainer = this.form.locator(
      'xpath=.//input[@name="rewardAddress"]/ancestor::div[.//label[@for=//input[@name="rewardAddress"]/@id]][1]',
    );
    this.rewardAddressError =
      this.rewardAddressContainer.getByTestId('inputMessageError');
    this.rewardAddressConnectedButton = this.rewardAddressContainer.getByRole(
      'button',
      { name: 'Use connected' },
    );
    this.rewardAddressTooltipIcon = this.rewardAddressContainer.getByRole(
      'img',
      {
        name: 'More info',
      },
    );
  }

  async fillForm(managerAddress: string, rewardAddress: string) {
    await test.step('Fill step 2 with manager and reward addresses', async () => {
      await this.managerAddressInput.fill(managerAddress);
      await this.rewardAddressInput.fill(rewardAddress);
      await this.continueButton.click();
    });
  }
}
