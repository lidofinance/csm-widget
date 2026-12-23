import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../shared/pages/base.page';

export class NotEligiblePage extends BasePage {
  mainContent: Locator;
  getStartedWithCsmBtn: Locator;

  curatedV2Card: Locator;
  curatedV2LearnMoreLink: Locator;
  createCmOperatorBtn: Locator;

  walletModal: Locator;
  disconnectBtn: Locator;

  constructor(page: Page) {
    super(page);

    this.mainContent = page.getByRole('main');
    this.getStartedWithCsmBtn = this.mainContent.getByTestId('heroJoinCsmBtn');

    this.curatedV2Card = page.getByTestId('moduleCard-curated-v2');
    this.curatedV2LearnMoreLink = this.curatedV2Card.getByRole('link', {
      name: 'Learn More',
    });
    this.createCmOperatorBtn = this.curatedV2Card.getByRole('link', {
      name: 'Create new NO',
    });

    this.walletModal = page.getByTestId('walletModal');
    this.disconnectBtn = this.walletModal.getByTestId('disconnectBtn');
  }
}
