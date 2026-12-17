import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../shared/pages/base.page';
import { BondRewards } from './elements/dashboard/element.bondRewards';
import { KeysSection } from './elements/dashboard/element.keysSection';
import { RolesSection } from './elements/dashboard/element.rolesSection';

export class DashboardPage extends BasePage {
  keysSection: KeysSection;
  bondRewards: BondRewards;
  rolesSection: RolesSection;

  whyModal: Locator;
  operatorName: Locator;
  operatorTypeTag: Locator;

  constructor(page: Page) {
    super(page);
    this.keysSection = new KeysSection(this.page);
    this.bondRewards = new BondRewards(this.page);
    this.rolesSection = new RolesSection(this.page);

    this.whyModal = this.page.getByTestId('whyModal');
    this.operatorName = this.page.getByTestId('operatorName');
    this.operatorTypeTag = this.page.getByTestId('operatorTypeTag');
  }

  async open() {
    await test.step('Open the Dasboard page', async () => {
      await this.openWithRetry('/', [this.operatorName]);
    });
  }
}
