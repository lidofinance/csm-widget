/* eslint-disable no-irregular-whitespace */
import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/cm-widget/consts/qase.const';
import { formatBalance } from 'utils/format-balance';
import {
  countCalendarDaysLeft,
  formatDate,
  isDayInPast,
} from 'utils/format-date';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { USD_AMOUNT_REGEX } from 'tests/shared/consts/regexp.const';
import { PRESETS } from 'tests/cm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Latest reward distribution',
  }),
  async () => {
    let snapshotId: string;

    test.beforeAll(async ({ cmSDK, forkActionService, widgetService }) => {
      snapshotId = await cmSDK.evmSnapshot();

      await test.step('Set up: report rewards', async () => {
        await widgetService.dashboardPage.open();
        await forkActionService.reportRewards();
      });
    });

    test.afterAll(async ({ cmSDK }) => {
      if (snapshotId) await cmSDK.evmRevert(snapshotId);
    });

    test.beforeEach(async ({ widgetService }) => {
      await widgetService.dashboardPage.open();
    });

    test('Should correctly display common information', async ({
      widgetService,
      cmSDK,
    }) => {
      const latestRewardsDistribution =
        widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

      const nodeOperatorId = await widgetService.extractNodeOperatorId();
      const lastRewards = await cmSDK.rewards.getOperatorRewardsInLastReport(
        BigInt(nodeOperatorId),
      );
      test.skip(
        !lastRewards,
        'No rewards in the last report for this operator',
      );

      await expect(latestRewardsDistribution.block).toContainText(
        'Latest distribution',
      );

      await test.step('Verify report frame information', async () => {
        const timestamps = await cmSDK.rewards.getLastReportTimestamps();
        const { lastReport } = await cmSDK.frame.getInfo();
        const expectedFrame = `${formatDate(timestamps?.start)} — ${formatDate(lastReport)}`;
        await expect(latestRewardsDistribution.reportFrame).toHaveText(
          expectedFrame,
        );
      });

      await test.step('Verify latest reward amount', async () => {
        const distributed = lastRewards?.distributed ?? 0n;
        await expect(latestRewardsDistribution.value).toHaveText(
          distributed === 0n
            ? '0Why?'
            : `+${formatBalance(distributed).trimmed} stETH`,
        );
        await expect(latestRewardsDistribution.usdPrice).toHaveText(
          USD_AMOUNT_REGEX,
        );
      });
    });

    test('Should show "Why" modal when operator got no rewards', async ({
      widgetService,
      cmSDK,
    }) => {
      const latestRewardsDistribution =
        widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

      const nodeOperatorId = await widgetService.extractNodeOperatorId();
      const lastRewards = await cmSDK.rewards.getOperatorRewardsInLastReport(
        BigInt(nodeOperatorId),
      );
      test.skip(
        !lastRewards || lastRewards.distributed !== 0n,
        'Operator did not have zero rewards in the last report',
      );

      await test.step('Verify "Why" link', async () => {
        await latestRewardsDistribution.whyLink.click();

        const whyModal = widgetService.dashboardPage.whyModal;
        await whyModal.waitFor({ state: 'visible' });
        const expectedTextContent =
          'Why didn’t I get rewards?There are main reason of you getting no reward within a frame:If your validator’s performance was below the threshold within the CM Performance Oracle frame the validator does not receive rewards for the given frame. Read more about the CM Performance Oracle.';
        await expect(whyModal).toContainText('Why didn’t I get rewards?');
        await expect(whyModal).toContainText(expectedTextContent);
      });

      await test.step('Verify closing modal', async () => {
        const whyModal = widgetService.dashboardPage.whyModal;
        await whyModal.getByRole('button').click();
        await whyModal.waitFor({ state: 'hidden' });
      });
    });

    test('Should correctly open etherscan by link', async ({
      widgetService,
      widgetConfig,
      cmSDK,
    }) => {
      const latestRewardsDistribution =
        widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

      const txHash = await cmSDK.rewards.getLastReportTransactionHash();
      test.skip(
        !txHash,
        'Latest rewards distribution transaction hash is not available',
      );

      const [etherscanPage] = await Promise.all([
        widgetService.dashboardPage.waitForPage(PAGE_WAIT_TIMEOUT),
        latestRewardsDistribution.txLink.click(),
      ]);
      expect(etherscanPage.url()).toContain(
        `${widgetConfig.standConfig.networkConfig.scan}tx/`,
      );
    });

    test('Tooltip verification for "Latest distribution" field', async ({
      widgetService,
      cmSDK,
    }) => {
      const latestRewardsDistribution =
        widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

      const nodeOperatorId = await widgetService.extractNodeOperatorId();
      const lastRewards = await cmSDK.rewards.getOperatorRewardsInLastReport(
        BigInt(nodeOperatorId),
      );
      const timestamps = await cmSDK.rewards.getLastReportTimestamps();
      test.skip(
        !lastRewards || !timestamps,
        'No rewards in the last report for this operator',
      );
      if (!lastRewards) return;

      const { lastReport } = await cmSDK.frame.getInfo();
      const tooltip = await widgetService.dashboardPage.openTooltip(
        latestRewardsDistribution.infoIcon,
      );

      // CM shows only the frame: keys and threshold lines are CSM-only
      await expect(tooltip).toHaveText(
        `Report frame: ${formatDate(timestamps?.start)} — ${formatDate(lastReport)}`,
      );
    });
    test('Upcoming Rewards Distribution Verification', async ({
      widgetService,
      cmSDK,
    }) => {
      const latestRewardsDistribution =
        widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

      const { lastReport, nextReport } = await cmSDK.frame.getInfo();

      await test.step('Verify "Next distribution" info', async () => {
        await expect(latestRewardsDistribution.nextRewardsInfo).toContainText(
          'Next distribution',
        );

        await test.step('Verify report frame information', async () => {
          const expectedFrame = `${formatDate(lastReport)} — ${formatDate(nextReport)}`;
          await expect(latestRewardsDistribution.nextReportFrame).toHaveText(
            expectedFrame,
          );
        });
      });

      await test.step('Verify expected days for reward', async () => {
        const expectedDays = countCalendarDaysLeft(nextReport);
        let expectedDaysText = `In ~${expectedDays} ${expectedDays === 1 ? 'day' : 'days'}`;
        if (isDayInPast(nextReport)) {
          expectedDaysText = 'Distribution is delayed';
        } else if (expectedDays <= 0) {
          expectedDaysText = 'Today';
        }

        await expect(latestRewardsDistribution.expectedDays).toHaveText(
          expectedDaysText,
        );
      });
    });
  },
);
