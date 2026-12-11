import { expect as baseExpect, Locator } from '@playwright/test';

/**
 * Playwright `expect` plus app-ui matchers.
 * `toBeSelected`: tabs and listbox options mark the choice with aria-selected,
 * where `toBeChecked` doesn't apply (it needs a radio/checkbox).
 */
export const expect = baseExpect.extend({
  async toBeSelected(locator: Locator, options?: { timeout?: number }) {
    const assertionName = 'toBeSelected';
    let pass: boolean;
    let matcherResult: { actual?: unknown } | undefined;
    try {
      const expectation = this.isNot
        ? baseExpect(locator).not
        : baseExpect(locator);
      await expectation.toHaveAttribute('aria-selected', 'true', options);
      pass = true;
    } catch (e) {
      matcherResult = (e as { matcherResult?: { actual?: unknown } })
        .matcherResult;
      pass = false;
    }
    if (this.isNot) pass = !pass;

    const message = () =>
      this.utils.matcherHint(assertionName, undefined, undefined, {
        isNot: this.isNot,
      }) +
      '\n\n' +
      `Locator: ${locator}\n` +
      `Expected: aria-selected=${this.isNot ? 'not ' : ''}"true"\n` +
      `Received: ${this.utils.printReceived(matcherResult?.actual)}`;

    return {
      message,
      pass,
      name: assertionName,
      expected: 'true',
      actual: matcherResult?.actual,
    };
  },
});
