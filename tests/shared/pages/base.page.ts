import { expect, Locator, Page, test } from '@playwright/test';
import { Header } from '../../cm-widget/pages/elements/common/element.header';
import { RPC_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { ConnectWalletModal } from '../../cm-widget/pages/elements/common/element.connectWalletModal';

export class BasePage {
  page: Page;
  header: Header;
  connectWalletModal: ConnectWalletModal;
  tooltipWrapper: Locator;
  pageTitle: Locator;
  pageSubtitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new Header(this.page);
    this.connectWalletModal = new ConnectWalletModal(this.page);
    this.tooltipWrapper = this.page.getByTestId('tooltipWrapper');
    this.pageTitle = this.page.getByTestId('pageTitle');
    this.pageSubtitle = this.page.getByTestId('pageSubtitle');
  }

  async getClipboardText() {
    return String(await this.page.evaluate('navigator.clipboard.readText()'));
  }

  async openWithRetry(
    url: string,
    textLocatorForWaiting: Locator | Locator[],
    attempt = 1,
  ): Promise<void> {
    try {
      await this.page.goto(url);

      await test.step('Wait for expected element to load', async () => {
        if (Array.isArray(textLocatorForWaiting)) {
          for (const locator of textLocatorForWaiting) {
            await this.waitForTextContent(locator, 180000);
          }
        } else {
          await this.waitForTextContent(
            textLocatorForWaiting,
            RPC_WAIT_TIMEOUT,
          );
        }
      });
    } catch (e) {
      if (attempt >= 2) throw e;
      console.warn(`Open attempt ${attempt} failed. Retrying...`);
      return this.openWithRetry(url, textLocatorForWaiting, attempt + 1);
    }
  }

  async getCookie(name: string) {
    const cookies = await this.page.context().cookies();
    return cookies.find((cookie) => cookie.name === name);
  }

  async getStorageData(name: string | string[]) {
    return test.step(`Get data from Local Storage by key '${name}'`, async () => {
      return this.page.evaluate((names) => {
        if (Array.isArray(names)) {
          return names.map((name) => localStorage.getItem(name));
        } else {
          return localStorage.getItem(names);
        }
      }, name);
    });
  }

  async getSessionStorageData(name: string | string[]) {
    return test.step(`Get data from Session Storage by key '${name}'`, async () => {
      return this.page.evaluate((names) => {
        if (Array.isArray(names)) {
          return names.map((name) => sessionStorage.getItem(name));
        } else {
          return sessionStorage.getItem(names);
        }
      }, name);
    });
  }

  async removeKeyFromSessionStorage(name: string) {
    await this.page.evaluate((key) => {
      sessionStorage.removeItem(key);
    }, name);
  }

  async removeKeyFromLocalStorage(name: string) {
    await this.page.evaluate((key) => {
      localStorage.removeItem(key);
    }, name);
  }

  async setStorageData(name: string, value: any) {
    await this.page.evaluate(
      ({ name, value }) => {
        localStorage.setItem(name, value);
      },
      { name, value },
    );
  }

  async waitForTextContent(locator: Locator, timeout = RPC_WAIT_TIMEOUT) {
    return test.step('Wait for text content to be non-empty', async () => {
      await expect(locator).toHaveText(/\S/, { timeout });
      return (await locator.textContent())?.trim() ?? '';
    });
  }

  async waitForTextContentToBeEmpty(locator: Locator) {
    return await locator.evaluate(async (element) => {
      return new Promise<string>((resolve) => {
        const checkText = () => {
          const text = element.textContent?.trim();
          if (text && text.length === 0) {
            resolve(text);
          } else {
            requestAnimationFrame(checkText);
          }
        };
        requestAnimationFrame(checkText);
      });
    });
  }

  async waitForPage(timeout = RPC_WAIT_TIMEOUT) {
    const page = await this.page
      .context()
      .waitForEvent('page', { timeout: timeout });
    await page.waitForLoadState('load');
    return page;
  }

  async allowUseCookies() {
    await test.step('Allow use cookies (if available)', async () => {
      if (
        await this.page
          .getByRole('button')
          .getByText('Allow')
          .isVisible({ timeout: 3000 })
      ) {
        await this.page.getByRole('button').getByText('Allow').click();
      }
    });
  }

  async declineUseCookies() {
    await this.page.getByRole('button').getByText('Decline').click();
  }

  async getWebsiteTitle() {
    return await this.page.title();
  }

  async getPageTitle() {
    return this.page.locator('main >> h1').textContent();
  }

  async getPageSubTittle() {
    return this.page.locator('main >> h4').textContent();
  }

  async closeModalWindow() {
    await test.step('Close modal window', async () => {
      await this.page.mouse.click(32, 32);
    });
  }

  async closeTooltip() {
    await this.page.mouse.move(0, 0);
  }

  async openTooltip(icon: Locator) {
    const tooltip = this.page.getByRole('tooltip');
    await test.step('Open tooltip', async () => {
      await expect(async () => {
        await this.closeTooltip();
        await icon.hover();
        await expect(tooltip).toBeVisible({ timeout: 2000 });
      }).toPass({ timeout: RPC_WAIT_TIMEOUT });
    });
    return tooltip;
  }

  async getHoveredContent(timeout = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const result = await this.page.evaluate(() => {
        return (
          document.querySelectorAll('#lido-ui-modal-root div[data-placement]')
            .length === 1
        );
      });
      if (result) {
        break;
      }
    }
    return this.page.locator('#lido-ui-modal-root');
  }

  async hoverElement(element: Locator) {
    await element.hover();
    return this.waitForTextContent(await this.getHoveredContent());
  }
}
