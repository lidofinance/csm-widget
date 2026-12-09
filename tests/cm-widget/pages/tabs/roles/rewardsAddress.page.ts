import { WalletPage } from '@lidofinance/wallets-testing-wallets';
import { Locator, Page, test } from '@playwright/test';
import { LOW_TIMEOUT, STAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { BasePage } from '../../../../shared/pages/base.page';

export class RewardsAddressPage extends BasePage {
  form: Locator;

  currentTitledAddress: Locator;
  currentAddress: Locator;
  currentAddressEtherscanLink: Locator;

  // Proposed address elements
  proposedAddress: Locator;
  pendingTitledAddress: Locator;
  pendingAddress: Locator;
  pendingAddressEtherscanLink: Locator;
  revokeButton: Locator;

  addressInput: Locator;
  validationInputTooltip: Locator;
  addressValidIcon: Locator;
  inputLabel: Locator;
  proposeButton: Locator;

  note: Locator;

  constructor(
    public page: Page,
    public walletPage: WalletPage,
  ) {
    super(page);
    this.form = this.page.getByTestId('changeRoleForm');
    this.currentTitledAddress = this.form.getByTestId('currentRoleAddress');
    this.currentAddress = this.form.getByTestId('currentAddress');
    this.currentAddressEtherscanLink = this.currentAddress.getByRole('link', {
      name: 'View on Etherscan',
    });

    // Proposed address elements: the card itself carries the "Change pending" title
    this.proposedAddress = this.form.getByTestId('proposedAddress');
    this.pendingTitledAddress = this.proposedAddress;
    this.pendingAddress = this.proposedAddress.getByTestId('pendingAddress');
    this.pendingAddressEtherscanLink = this.pendingAddress.getByRole('link', {
      name: 'View on Etherscan',
    });

    this.revokeButton = this.proposedAddress.getByRole('button', {
      name: 'Cancel',
    });
    this.addressInput = this.form.locator('input[name="address"]');

    // the label is a sibling of the input, bound by for=id; it also holds the ENS chips
    this.inputLabel = this.form.locator(
      'xpath=.//label[@for=//input[@name="address"]/@id]',
    );
    this.validationInputTooltip = this.form.getByTestId('inputMessageError');
    // the identicon of a resolved address; the ENS spinner is the loader
    this.addressValidIcon = this.addressInput
      .locator('xpath=ancestor::label[1]')
      .locator('svg:not([data-testid="loader"]):not([data-testid="loader"] *)');

    this.proposeButton = this.form.getByRole('button', {
      name: 'Propose a new rewards address',
    });
    this.note = this.form.getByTestId('noteText');
  }

  async open() {
    await test.step('Open Rewards Address tab', async () => {
      await this.page.goto('/settings/rewards-address');
      await this.currentAddress.waitFor({ state: 'visible' });
    });
  }

  async isPendingRole() {
    return test.step('Check if rewards address role is pending', async () => {
      return this.proposedAddress.isVisible();
    });
  }

  async revokePendingRole() {
    await test.step('Revoke pending rewards address role', async () => {
      if (!(await this.isPendingRole())) {
        console.warn('No pending rewards address role to revoke');
        return;
      }

      await test.step('Do revoke', async () => {
        await this.revokeButton.click();

        await this.page.waitForSelector(
          `text=You are canceling request for rewards address change`,
          { timeout: STAGE_WAIT_TIMEOUT },
        );

        await this.walletPage.confirmTx();

        await this.page.waitForSelector(
          `text=Proposed request for rewards address has been canceled`,
          { timeout: STAGE_WAIT_TIMEOUT },
        );
      });

      await this.closeModalWindow();
    });
  }

  async proposeNewAddress(address: string) {
    await test.step('Propose a new rewards address', async () => {
      if (await this.isPendingRole()) {
        console.warn('There is already a pending rewards address role');
        return;
      }

      await this.addressInput.fill(address);
      await this.page.waitForTimeout(LOW_TIMEOUT);
      await this.addressValidIcon.waitFor({ state: 'visible' });
      await this.proposeButton.click();

      const modalContinueButton = this.page.getByRole('button', {
        name: 'Continue',
      });

      await modalContinueButton.waitFor({
        state: 'visible',
      });
      await test.step('Do proposal', async () => {
        await modalContinueButton.click();

        await this.page.waitForSelector(
          `text=You are proposing rewards address change`,
          { timeout: STAGE_WAIT_TIMEOUT },
        );

        await this.walletPage.confirmTx();

        await this.page.waitForSelector(
          `text=New rewards address has been proposed`,
          { timeout: STAGE_WAIT_TIMEOUT },
        );
      });

      await this.closeModalWindow();

      await this.proposedAddress.waitFor({ state: 'visible' });
    });
  }
}
