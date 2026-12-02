import { Locator, Page } from '@playwright/test';

export class ApplicationFormStatus {
  page: Page;
  form: Locator;
  scoreChip: Locator;
  applicationSection: Locator;
  applicationInfo: Locator;
  mainAddressInput: Locator;
  mainAddressLabel: Locator;
  applyAgainBtn: Locator;

  //socials links
  twitterLinkInput: Locator;
  twitterLinkLabel: Locator;
  discordLinkInput: Locator;
  discordLinkLabel: Locator;

  // "Your score" table
  scorePointsSection: Locator;
  proofOfHumanityRow: Locator;
  proofOfExperienceRow: Locator;
  proofOfEngagementRow: Locator;
  totalScoreBreakdown: Locator;
  viewBreakdownBtn: Locator;

  // "Score breakdown" modal
  scoreBreakdownModal: Locator;
  scoreBreakdownTotal: Locator;
  proofOfHumanityCollapse: Locator;
  proofOfExperienceCollapse: Locator;
  proofOfEngagementCollapse: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = page.getByTestId('applicationFormStatus');
    this.scoreChip = this.form.getByTestId('scoreChip');
    // The "View application" modal renders in a portal, outside the form
    this.applicationSection = page.getByTestId('applicationSection');
    this.applicationInfo = this.form.getByTestId('applicationInfo');

    this.mainAddressInput = this.applicationSection.locator(
      'input[name="mainAddress"]',
    );
    this.mainAddressLabel = this.applicationSection.locator(
      'xpath=//input[@name="mainAddress"]/ancestor::label',
    );
    this.applyAgainBtn = this.form.getByRole('button', { name: 'Apply again' });
    // socials links
    this.twitterLinkInput = this.applicationSection.locator(
      'input[name="twitterLink"]',
    );
    this.twitterLinkLabel = this.applicationSection.locator(
      'xpath=//input[@name="twitterLink"]/ancestor::label',
    );
    this.discordLinkInput = this.applicationSection.locator(
      'input[name="discordLink"]',
    );
    this.discordLinkLabel = this.applicationSection.locator(
      'xpath=//input[@name="discordLink"]/ancestor::label',
    );
    // "Your score" table: rows have testids, each row has the
    // categoryTitle, scoreStatusIcon, requiredPoints and points cells
    this.scorePointsSection = this.form.getByTestId('scorePointsSection');
    this.proofOfHumanityRow =
      this.scorePointsSection.getByTestId('proofOfHumanity');
    this.proofOfExperienceRow =
      this.scorePointsSection.getByTestId('proofOfExperience');
    this.proofOfEngagementRow =
      this.scorePointsSection.getByTestId('proofOfEngagement');
    this.totalScoreBreakdown = this.scorePointsSection.getByTestId(
      'totalScoreBreakdown',
    );
    this.viewBreakdownBtn = this.scorePointsSection.getByRole('button', {
      name: 'View breakdown',
    });
    // The score breakdown modal renders in a portal, outside the form.
    // Category sections there have ids, not testids
    this.scoreBreakdownModal = page.getByTestId('scoreBreakdownModal');
    this.scoreBreakdownTotal = this.scoreBreakdownModal.getByTestId(
      'scoreBreakdownTotal',
    );
    this.proofOfHumanityCollapse =
      this.scoreBreakdownModal.locator('#proofOfHumanity');
    this.proofOfExperienceCollapse =
      this.scoreBreakdownModal.locator('#proofOfExperience');
    this.proofOfEngagementCollapse =
      this.scoreBreakdownModal.locator('#proofOfEngagement');
  }

  async openScoreBreakdown() {
    await this.viewBreakdownBtn.click();
    await this.scoreBreakdownModal.waitFor({ state: 'visible' });
  }
}
