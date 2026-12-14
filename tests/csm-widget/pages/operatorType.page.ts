import { Locator, Page, test } from '@playwright/test';
import { BasePage } from '../../shared/pages/base.page';
import { WalletPage } from '@lidofinance/wallets-testing-wallets';
import { TxModal } from './elements/common/element.txProgressModal';
import { ApplicationForm } from './tabs/operatorType/ics/applicationForm.page';
import { DvtApplicationForm } from './tabs/operatorType/idvtc/dvtApplicationForm.page';
import { ClaimIdvtcPage } from './tabs/operatorType/idvtc/claimIdvtc.page';
import { ClaimIcsPage } from './tabs/operatorType/ics/claimIcs.page';

export class OperatorTypePage extends BasePage {
  applicationForm: ApplicationForm;
  dvtApplicationForm: DvtApplicationForm;
  claimIdvtc: ClaimIdvtcPage;
  claimIcs: ClaimIcsPage;
  txModal: TxModal;

  idvtcApplyButton: Locator;
  idvtcIssuedChip: Locator;
  operatorTypeCurrent: Locator;
  icsCard: Locator;
  icsCardChip: Locator;
  icsApplyButton: Locator;
  claimIcsAlert: Locator;
  claimAlert: Locator;
  claimAlertButton: Locator;
  notificationsBell: Locator;
  claimNotificationButton: Locator;
  navClaimCounter: Locator;
  claimPageTitle: Locator;

  constructor(
    page: Page,
    public walletPage: WalletPage,
  ) {
    super(page);
    this.applicationForm = new ApplicationForm(page, walletPage);
    this.dvtApplicationForm = new DvtApplicationForm(page, walletPage);
    this.claimIdvtc = new ClaimIdvtcPage(page);
    this.claimIcs = new ClaimIcsPage(page);
    this.txModal = new TxModal(page);

    this.idvtcApplyButton = this.page.getByTestId('dvtApplyButton');
    this.idvtcIssuedChip = this.page
      .getByTestId('scoreChip')
      .filter({ hasText: 'Issued' });
    this.operatorTypeCurrent = this.page.getByTestId('operatorTypeCurrent');
    // ICS chip and action live in the banner on /type/ics-system
    this.icsCard = this.page.getByTestId('applicationBanner');
    this.icsCardChip = this.icsCard.getByTestId('scoreChip');
    this.icsApplyButton = this.icsCard.getByTestId('icsApplyButton');
    this.claimIcsAlert = this.page.getByTestId('claimIcsAlert');
    this.claimAlert = this.page.getByTestId('claimIdvtcAlert');
    this.claimAlertButton = this.claimAlert.getByRole('link', {
      name: 'Go to Claim page',
    });
    this.notificationsBell = this.page.getByTestId('notificationsBell');
    this.claimNotificationButton = this.page
      .getByTestId('notificationItem-claim-idvtc')
      .getByRole('link', { name: 'Go to Claim page' });
    this.navClaimCounter = this.page
      .getByTestId('navItem')
      .filter({ hasText: 'Operator Type' })
      .getByTestId('navCounter');
    this.claimPageTitle = this.page.getByTestId('pageTitle');
  }

  async openTypePage() {
    await test.step('Open the Operator Type page', async () => {
      await this.openWithRetry(
        '/type',
        this.page.getByTestId('operatorTypeSection'),
      );
    });
  }

  async openIcsOverviewPage() {
    await test.step('Open the ICS overview page', async () => {
      await this.openWithRetry('/type/ics-system', this.pageTitle);
    });
  }

  async openIdvtcDescriptionPage() {
    await test.step('Open the IDVTC description page', async () => {
      await this.openWithRetry('/type/idvtc-description', this.pageTitle);
    });
  }
}
