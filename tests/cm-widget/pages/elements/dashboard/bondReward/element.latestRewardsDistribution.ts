import { Locator } from '@playwright/test';

export class LatestRewardsDistributionBlock {
  block: Locator;
  value: Locator;
  infoIcon: Locator;
  usdPrice: Locator;
  reportFrame: Locator;
  txLink: Locator;
  whyLink: Locator;

  nextRewardsInfo: Locator;
  expectedDays: Locator;
  nextReportFrame: Locator;

  constructor(card: Locator) {
    this.block = card.getByTestId('lastRewardsBlock');
    this.value = this.block.getByTestId('rowHeader');
    this.infoIcon = this.block.getByTestId('iconTooltip');
    this.usdPrice = this.block.getByTestId('usdPrice');
    this.reportFrame = this.block.getByTestId('reportFrame');
    this.txLink = this.block.getByTestId('distributionTxLink');
    this.whyLink = this.block.getByTestId('whyLink');

    this.nextRewardsInfo = card.getByTestId('nextRewardsInfo');
    this.expectedDays = this.nextRewardsInfo.getByTestId('expectedDays');
    this.nextReportFrame = this.nextRewardsInfo.getByTestId('nextReportFrame');
  }
}
