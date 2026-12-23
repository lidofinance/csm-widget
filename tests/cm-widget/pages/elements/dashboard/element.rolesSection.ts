import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';

export class RolesSection extends BasePage {
  page: Page;

  section: Locator;
  sectionHeaderLink: Locator;

  rewardAddressRow: Locator;
  managerAddressRow: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;

    this.section = this.page.getByTestId('dashboardHeaderCard');
    this.sectionHeaderLink = this.section.getByTestId('dashboardSettingsLink');

    this.rewardAddressRow = this.section.getByTestId('operatorRewardsAddress');
    this.managerAddressRow = this.section.getByTestId('operatorManagerAddress');
  }
}
