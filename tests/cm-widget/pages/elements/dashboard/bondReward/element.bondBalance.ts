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
  lockedBondBalance: Locator;
  debtBalance: Locator;
  pendingToSplitBalance: Locator;
  toSplittersBalance: Locator;

  constructor(section: Locator) {
    this.block = section.getByTestId('bondBalanceBlock');
    this.tooltipIcon = this.block.getByRole('img', { name: 'More info' });
    this.sectionHeaderLink = this.block.getByTestId('sectionHeaderLink');
    this.commonBalance = this.block.getByTestId('commonBalance');
    this.usdPrice = this.block.getByTestId('usdPrice');

    this.requiredBondBalance = this.block.getByTestId('requiredBondBalance');
    // Shows "Excess bond" or "Insufficient bond" depending on the bond state
    this.excessBondBalance = this.block.getByTestId('excessBondBalance');
    this.rewardsBalance = this.block.getByTestId('rewardsBalance');
    this.lockedBondBalance = this.block.getByTestId('lockedBondBalance');
    this.debtBalance = this.block.getByTestId('debtBalance');
    this.pendingToSplitBalance = this.block.getByTestId(
      'pendingToSplitBalance',
    );
    this.toSplittersBalance = this.block.getByTestId('toSplittersBalance');
  }
}
