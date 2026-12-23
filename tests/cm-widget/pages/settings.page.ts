import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../shared/pages/base.page';
import {
  RewardsAddressPage,
  ManagerAddressPage,
  InboxRequestsPage,
} from './tabs/roles';
import { MetadataPage } from './tabs/settings/metadata.page';
import { ClaimerPage } from './tabs/settings/claimer.page';
import { SplitsPage } from 'tests/shared/pages/splits.page';
import { WalletPage } from '@lidofinance/wallets-testing-wallets';
import { RolesModal } from './elements/roles/rolesModal.element';
import { TxModal } from './elements/common/element.txProgressModal';

export class SettingsPage extends BasePage {
  rewardsAddressPage: RewardsAddressPage;
  managerAddressPage: ManagerAddressPage;
  inboxRequestsPage: InboxRequestsPage;
  metadataPage: MetadataPage;
  claimerPage: ClaimerPage;
  splitsPage: SplitsPage;
  modalRoot: RolesModal;
  txModal: TxModal;
  metadataLink: Locator;
  rewardsAddressLink: Locator;
  managerAddressLink: Locator;
  incomingRequestsViewButton: Locator;

  constructor(page: Page, walletPage: WalletPage) {
    super(page);
    this.rewardsAddressPage = new RewardsAddressPage(this.page, walletPage);
    this.managerAddressPage = new ManagerAddressPage(this.page, walletPage);
    this.inboxRequestsPage = new InboxRequestsPage(this.page, walletPage);
    this.metadataPage = new MetadataPage(this.page);
    this.claimerPage = new ClaimerPage(this.page);
    this.splitsPage = new SplitsPage(this.page, walletPage);
    this.modalRoot = new RolesModal(this.page);
    this.txModal = new TxModal(this.page);
    this.metadataLink = this.page
      .getByTestId('settingsMetadataSection')
      .getByTestId('metadataRow')
      .getByRole('link');
    const rolesSection = this.page.getByTestId('settingsRolesSection');
    this.rewardsAddressLink = rolesSection
      .getByTestId('rewardsAddressRow')
      .getByRole('link', { name: 'Rewards Address' });
    this.managerAddressLink = rolesSection
      .getByTestId('managerAddressRow')
      .getByRole('link', { name: 'Manager Address' });
    this.incomingRequestsViewButton = this.page
      .getByTestId('incomingRequestsBanner')
      .getByTestId('incomingRequestsBannerButton');
  }
}
