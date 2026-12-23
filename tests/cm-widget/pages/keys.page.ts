import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../shared/pages/base.page';
import { CreateNodeOperatorForm } from './elements/keys/element.createNodeOperatorForm';
import { RemovePage } from './tabs/keys/remove.page';
import { SubmitPage } from './tabs/keys/submit.page';
import { KeysViewPage } from './tabs/keys/keysView.page';

export class KeysPage extends BasePage {
  base: BasePage;

  // Own elements
  createNodeOperatorForm: CreateNodeOperatorForm;
  headerTitle: Locator;
  headerSubTitle: Locator;
  keysStatsCard: Locator;
  submitKeyLink: Locator;
  deleteKeyLink: Locator;

  // Tabs
  removePage: RemovePage;
  submitPage: SubmitPage;
  keysView: KeysViewPage;

  constructor(page: Page) {
    super(page);
    this.base = new BasePage(page);
    this.removePage = new RemovePage(page);
    this.submitPage = new SubmitPage(page);
    this.keysView = new KeysViewPage(page);
    this.createNodeOperatorForm = new CreateNodeOperatorForm(this.page);
    this.headerTitle = this.page.getByText('Create a Node Operator');
    this.headerSubTitle = this.page.getByText('Upload your first key(s)');
    this.keysStatsCard = this.page.getByTestId('keysStatsCard');
    this.submitKeyLink = this.keysStatsCard.getByRole('link', {
      name: 'Submit new key',
    });
    this.deleteKeyLink = this.keysStatsCard.getByRole('link', {
      name: 'Delete key',
    });
  }

  async goto() {
    await test.step('Open the Keys page to create new node operator', async () => {
      await this.openWithRetry(
        '/create',
        this.createNodeOperatorForm.formBlock,
      );
    });
  }

  async openSubmitPage() {
    await this.submitPage.open();
    return this.submitPage;
  }

  async openRemovePage() {
    await this.removePage.open();
    return this.removePage;
  }

  async isNewOperator() {
    return (
      (await this.headerTitle.isVisible()) &&
      (await this.headerSubTitle.isVisible())
    );
  }
}
