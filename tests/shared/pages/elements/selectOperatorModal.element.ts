import { Locator, Page, test } from '@playwright/test';
import {
  COMMON_ACTION_TIMEOUT,
  PAGE_WAIT_TIMEOUT,
} from 'tests/shared/consts/timeouts';

export class SelectOperatorModalElement {
  page: Page;
  modal: Locator;
  rows: Locator;
  loader: Locator;
  trigger: Locator;
  chooseTip: Locator;
  settledState: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = this.page.getByTestId('selectOperatorModal');
    this.rows = this.page.getByTestId('selectModalOperatorRow');
    this.loader = this.page.getByTestId('selectOperatorModalLoader');
    this.trigger = this.page.getByTestId('nodeOperatorHeader');
    this.chooseTip = this.page.getByTestId('chooseOperatorTip');
    this.settledState = this.page
      .getByTestId('connectBtn')
      .or(this.trigger)
      .or(this.rows)
      .first();
  }

  async selectOperatorIfPrompted() {
    await test.step('Select a Node Operator if the widget asks', async () => {
      await this.settledState
        .waitFor({ state: 'visible', timeout: COMMON_ACTION_TIMEOUT })
        .catch(() => undefined);
      await this.loader
        .waitFor({ state: 'hidden', timeout: COMMON_ACTION_TIMEOUT })
        .catch(() => undefined);

      if (!(await this.rows.first().isVisible())) {
        if (!(await this.chooseTip.isVisible())) return;
        await this.trigger.click();
      }

      await this.rows.first().click();
      await this.modal.waitFor({ state: 'hidden', timeout: PAGE_WAIT_TIMEOUT });
    });
  }
}
