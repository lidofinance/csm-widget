import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../shared/pages/base.page';
import { GroupSummaryCard } from './elements/group/element.groupSummaryCard';
import { OperatorCard } from './elements/group/element.operatorCard';

export class GroupPage extends BasePage {
  root: Locator;
  summary: GroupSummaryCard;
  operatorCards: Locator;

  constructor(page: Page) {
    super(page);
    this.root = this.page.getByTestId('groupSection');
    this.pageTitle = this.root.getByTestId('groupSectionTitle');
    this.summary = new GroupSummaryCard(this.page);
    this.operatorCards = this.root.getByTestId('operatorCard');
  }

  operator(operatorId: number): OperatorCard {
    const root = this.operatorCards.and(
      this.page.locator(`[data-operator-id="${operatorId}"]`),
    );
    return new OperatorCard(this.page, root);
  }

  async open() {
    await test.step('Open My Operators page', async () => {
      await this.openWithRetry('/operators', this.operatorCards.first());
    });
  }
}
