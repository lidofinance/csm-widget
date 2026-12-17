import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';
import { AvailableToClaimBlock } from './bondReward/element.availableToClaimSection';
import { BondBalanceBlock } from './bondReward/element.bondBalance';
import { LatestRewardsDistributionBlock } from './bondReward/element.latestRewardsDistribution';

export class BondRewards extends BasePage {
  page: Page;

  section: Locator;

  availableToClaim: AvailableToClaimBlock;
  bondBalance: BondBalanceBlock;
  latestRewardsDistribution: LatestRewardsDistributionBlock;

  constructor(page: Page) {
    super(page);
    this.page = page;

    this.section = this.page.getByTestId('dashboardPage');

    this.availableToClaim = new AvailableToClaimBlock(this.section);
    this.bondBalance = new BondBalanceBlock(this.section);
    this.latestRewardsDistribution = new LatestRewardsDistributionBlock(
      this.availableToClaim.block,
    );
  }
}
