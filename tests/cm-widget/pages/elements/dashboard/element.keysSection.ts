import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../shared/pages/base.page';

export class KeysSection extends BasePage {
  page: Page;

  section: Locator;
  sectionHeaderLink: Locator;
  keysChip: Locator;

  stakeColumnActive: Locator;
  stakeColumnActiveTooltip: Locator;
  stakeColumnActiveKeys: Locator;
  stakeColumnDepositable: Locator;
  stakeColumnDepositableTooltip: Locator;
  stakeColumnDepositableKeys: Locator;
  stakeColumnTsa: Locator;
  stakeColumnTsaTooltip: Locator;

  keysPendingActivationCount: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;

    this.section = this.page.getByTestId('dashboardKeysSection');
    this.sectionHeaderLink = this.section.getByTestId('sectionHeaderLink');
    this.keysChip = this.section.getByTestId('moreKeysChip');

    this.stakeColumnActive = this.section.getByTestId('stakeColumnActive');
    this.stakeColumnActiveTooltip =
      this.stakeColumnActive.getByTestId('iconTooltip');
    this.stakeColumnActiveKeys = this.section.getByTestId(
      'stakeColumnActiveKeys',
    );
    this.stakeColumnDepositable = this.section.getByTestId(
      'stakeColumnDepositable',
    );
    this.stakeColumnDepositableTooltip =
      this.stakeColumnDepositable.getByTestId('iconTooltip');
    this.stakeColumnDepositableKeys = this.section.getByTestId(
      'stakeColumnDepositableKeys',
    );
    this.stakeColumnTsa = this.section.getByTestId('stakeColumnTsa');
    this.stakeColumnTsaTooltip = this.stakeColumnTsa.getByTestId('iconTooltip');

    this.keysPendingActivationCount = this.section.getByTestId(
      'keysPendingActivationCount',
    );
  }
}
