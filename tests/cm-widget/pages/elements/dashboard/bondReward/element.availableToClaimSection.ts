import { Locator } from '@playwright/test';

export class AvailableToClaimBlock {
  block: Locator;
  tooltipIcon: Locator;
  sectionHeaderLink: Locator;
  commonBalance: Locator;
  usdPrice: Locator;

  constructor(section: Locator) {
    this.block = section.getByTestId('availableToClaimBlock');
    this.tooltipIcon = this.block
      .getByRole('img', { name: 'More info' })
      .first();
    this.sectionHeaderLink = this.block.getByTestId('sectionHeaderLink');
    this.commonBalance = this.block.getByTestId('availableToClaimBalance');
    this.usdPrice = this.block.getByTestId('usdPrice').first();
  }
}
