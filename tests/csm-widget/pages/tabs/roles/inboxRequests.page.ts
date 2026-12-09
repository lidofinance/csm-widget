import { WalletPage } from '@lidofinance/wallets-testing-wallets';
import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { Locator, Page, test } from '@playwright/test';
import { ROLES, SHORT_ROLES } from 'tests/shared/consts/roles';
import { STAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { BasePage } from '../../../../shared/pages/base.page';

export class InboxRequestsPage extends BasePage {
  acceptRequestButton: Locator;

  constructor(
    public page: Page,
    public walletPage: WalletPage,
  ) {
    super(page);

    this.acceptRequestButton = this.page
      .getByRole('button', { name: 'Accept request' })
      .first();
  }

  async open() {
    await test.step('Open Inbox Requests tab', async () => {
      await this.openWithRetry('/settings/inbox', this.acceptRequestButton);
    });
  }

  // card id is "<module>-<R|M>-<id>"; without a module any module matches
  getRequestLocator(noNumber: number, role: ROLES, module?: MODULE_NAME) {
    const requestId = `${SHORT_ROLES[role]}-${noNumber}`;
    // leading "-" keeps "-M-5" from matching "-M-50"
    return this.page.locator(
      module
        ? `[data-testid="inviteCard"][data-invite-id="${module}-${requestId}"]`
        : `[data-testid="inviteCard"][data-invite-id$="-${requestId}"]`,
    );
  }

  async acceptRequest(noNumber: number, role: ROLES, module?: MODULE_NAME) {
    await test.step(`Accept ${role} request for #${noNumber} node operator`, async () => {
      await test.step('Accept request', async () => {
        await this.getRequestLocator(noNumber, role, module)
          .getByRole('button', { name: 'Accept request' })
          .click();

        await this.page.waitForSelector(
          `text=You are accepting address change`,
          { timeout: STAGE_WAIT_TIMEOUT },
        );

        await this.walletPage.confirmTx();

        await this.page.waitForSelector(
          `text=Address change has been accepted`,
          { timeout: STAGE_WAIT_TIMEOUT },
        );
      });

      await this.closeModalWindow();
    });
  }
}
