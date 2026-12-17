import { Locator, Page } from '@playwright/test';

export class WelcomeSection {
  page: Page;
  welcomeSection: Locator;
  connectWalletBtn: Locator;
  csmModuleCard: Locator;
  joinCsmLink: Locator;
  createNodeOperatorBtn: Locator;
  detailedLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeSection = this.page.getByTestId('welcomeSection');
    this.connectWalletBtn = this.page.getByTestId('heroConnectBtn');
    this.csmModuleCard = this.page.getByTestId('moduleCard-csm');
    this.joinCsmLink = this.csmModuleCard.getByRole('link', {
      name: 'Join CSM',
    });
    this.createNodeOperatorBtn = this.page.getByTestId('createNodeOperatorBtn');
    this.detailedLink = this.welcomeSection.locator('a', {
      hasText: 'link',
    });
  }
}
