import { Locator, Page } from '@playwright/test';

export class StarterPackSection {
  page: Page;
  section: Locator;
  createNodeOperatorBtn: Locator;
  getStartedBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    // the hero is shown only to a wallet without Node Operators
    this.section = this.page.getByTestId('heroJoinCsmBtn');
    this.createNodeOperatorBtn = this.page
      .getByTestId('navItem')
      .filter({ hasText: 'Create Operator' });
    this.getStartedBtn = this.page.getByTestId('starterPackGetStarted');
  }
}
