import { Locator, Page, test } from '@playwright/test';
import { COMMON_ACTION_TIMEOUT } from 'tests/shared/consts/timeouts';

export class FaqItemElement {
  root: Locator;
  title: Locator;
  // app-ui Accordion renders no testids: the summary button carries
  // aria-expanded, the answer is the accordion's only child div
  toggle: Locator;
  content: Locator;

  constructor(root: Locator) {
    this.root = root;
    this.title = this.root.getByTestId('faqItemTitle');
    this.toggle = this.root.locator('[aria-expanded]').first();
    this.content = this.root.locator('xpath=./div');
  }

  getLink(name: string) {
    return this.content.getByRole('link', { name }).first();
  }

  async isExpanded() {
    return (await this.toggle.getAttribute('aria-expanded')) === 'true';
  }

  async expand() {
    await test.step('Expand FAQ section', async () => {
      if (!(await this.isExpanded())) await this.toggle.click();
    });
  }

  async collapse() {
    await test.step('Collapse FAQ section', async () => {
      if (await this.isExpanded()) await this.toggle.click();
    });
  }
}

export class FaqElement {
  page: Page;
  // FAQ lives in a drawer behind the floating "?" button
  button: Locator;
  root: Locator;
  items: Locator;
  titles: Locator;

  constructor(page: Page) {
    this.page = page;
    this.button = this.page.getByTestId('faqButton');
    this.root = this.page.getByTestId('faqSection');
    this.items = this.root.getByTestId('faqItem');
    this.titles = this.items.getByTestId('faqItemTitle');
  }

  getItem(title: string) {
    return new FaqItemElement(
      this.items.filter({
        has: this.page.getByTestId('faqItemTitle').filter({ hasText: title }),
      }),
    );
  }

  async open() {
    await test.step('Open FAQ', async () => {
      if (await this.root.isVisible()) return;
      await this.button.waitFor({
        state: 'visible',
        timeout: COMMON_ACTION_TIMEOUT,
      });
      await this.button.click();
      await this.root.waitFor({ state: 'visible' });
    });
  }
}
