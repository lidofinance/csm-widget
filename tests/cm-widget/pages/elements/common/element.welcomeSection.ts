import { Locator, Page } from '@playwright/test';

export class WelcomeSection {
  page: Page;
  welcomeSection: Locator;
  mainContent: Locator;
  connectWalletBtn: Locator;
  curatedV2Card: Locator;
  curatedV2LearnMoreLink: Locator;
  loader: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeSection = this.page.getByTestId('welcomeSection');
    this.mainContent = this.page.getByRole('main');
    this.connectWalletBtn = this.mainContent.getByTestId('heroConnectBtn');

    this.curatedV2Card = this.page.getByTestId('moduleCard-curated-v2');
    this.curatedV2LearnMoreLink = this.curatedV2Card.getByRole('link', {
      name: 'Learn More',
    });
    this.loader = this.welcomeSection.getByTestId('loader');
  }
}
