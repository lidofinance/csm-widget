import { Locator } from '@playwright/test';

export class BondBalanceBlock {
  block: Locator;
  tooltipIcon: Locator;
  sectionHeaderLink: Locator;
  commonBalance: Locator;
  usdPrice: Locator;

  requiredBondBalance: Locator;
  excessBondBalance: Locator;
  rewardsBalance: Locator;

  constructor(section: Locator) {
    this.block = section.getByTestId('bondBalanceBlock');
    this.tooltipIcon = this.block.getByRole('img', { name: 'More info' });
    this.sectionHeaderLink = this.block.getByTestId('sectionHeaderLink');
    this.commonBalance = this.block.getByTestId('commonBalance');
    this.usdPrice = this.block.getByTestId('usdPrice');

    this.requiredBondBalance = this.block.getByTestId('requiredBondBalance');
    this.excessBondBalance = this.block.getByTestId('excessBondBalance');
    this.rewardsBalance = this.block.getByTestId('rewardsBalance');
  }
}
