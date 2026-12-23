import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../shared/pages/base.page';
import { AddBondPage } from 'tests/shared/pages/bondRewards/addBond.page';
import { ClaimPage } from 'tests/shared/pages/bondRewards/claim.page';

export class BondRewardsPage extends BasePage {
  claim: ClaimPage;
  addBond: AddBondPage;
  bondStatsCard: Locator;
  claimBondButton: Locator;
  addBondButton: Locator;

  constructor(public page: Page) {
    super(page);
    this.claim = new ClaimPage(page);
    this.addBond = new AddBondPage(page);
    this.bondStatsCard = this.page.getByTestId('bondStatsCard');
    this.claimBondButton = this.bondStatsCard.getByTestId('claimBondButton');
    this.addBondButton = this.bondStatsCard.getByTestId('addBondButton');
  }
}
