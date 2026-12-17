import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';

export class KeysSection extends BasePage {
  page: Page;

  section: Locator;
  tooltipIcon: Locator;
  sectionHeaderLink: Locator;
  keysActiveCount: Locator;
  keysLiveCount: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;

    this.section = this.page.getByTestId('dashboardKeysSection');
    this.tooltipIcon = this.section.getByRole('img', { name: 'More info' });
    this.sectionHeaderLink = this.section.getByTestId('sectionHeaderLink');
    this.keysActiveCount = this.section.getByTestId('keysActiveCount');
    this.keysLiveCount = this.section.getByTestId('keysLiveCount');
  }
}
