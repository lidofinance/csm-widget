/* eslint-disable no-irregular-whitespace */
import { expect } from '@playwright/test';
import { test } from '../../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { qase } from 'playwright-qase-reporter/playwright';
import { formatBalance } from 'utils/format-balance';
import {
  countCalendarDaysLeft,
  formatDate,
  isDayInPast,
} from 'utils/format-date';
import { PAGE_WAIT_TIMEOUT } from 'tests/shared/consts/timeouts';
import { USD_AMOUNT_REGEX } from 'tests/shared/consts/regexp.const';
import { formatPercent } from 'utils/format-percent';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.dashboard,
    feature: 'Bond & Rewards',
    story: 'Latest reward distribution',
  }),
  async () => {
    let snapshotId: string;

    test.beforeAll(async ({ csmSDK, forkActionService, widgetService }) => {
      snapshotId = await csmSDK.evmSnapshot();

      await test.step('Set up: report rewards', async () => {
        await widgetService.dashboardPage.open();
        await forkActionService.reportRewards();
      });
    });

    test.afterAll(async ({ csmSDK }) => {
      if (snapshotId) await csmSDK.evmRevert(snapshotId);
    });

    test.beforeEach(async ({ widgetService }) => {
      await widgetService.dashboardPage.open();
    });

    test(
      qase(136, 'Should correctly display common information'),
      async ({ widgetService, csmSDK }) => {
        const latestRewardsDistribution =
          widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

        const nodeOperatorId = await widgetService.extractNodeOperatorId();
        const lastRewards = await csmSDK.rewards.getOperatorRewardsInLastReport(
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
          const timestamps = await csmSDK.rewards.getLastReportTimestamps();
          const { lastReport } = await csmSDK.frame.getInfo();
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
      },
    );

    test(
      qase(432, 'Should show "Why" modal when operator got no rewards'),
      async ({ widgetService, csmSDK }) => {
        const latestRewardsDistribution =
          widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

        const nodeOperatorId = await widgetService.extractNodeOperatorId();
        const lastRewards = await csmSDK.rewards.getOperatorRewardsInLastReport(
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
            'Why didn’t I get rewards?There are main reason of you getting no reward within a frame:If your validator’s performance was below the threshold within the CSM Performance Oracle frame the validator does not receive rewards for the given frame. Read more about the CSM Performance Oracle.';
          await expect(whyModal).toContainText('Why didn’t I get rewards?');
          await expect(whyModal).toContainText(expectedTextContent);
        });

        await test.step('Verify closing modal', async () => {
          const whyModal = widgetService.dashboardPage.whyModal;
          await whyModal.getByRole('button').click();
          await whyModal.waitFor({ state: 'hidden' });
        });
      },
    );

    test(
      qase(188, 'Should correctly open etherscan by link'),
      async ({ widgetService, widgetConfig, csmSDK }) => {
        const latestRewardsDistribution =
          widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

        const txHash = await csmSDK.rewards.getLastReportTransactionHash();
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
      },
    );

    test(
      qase(143, 'Tooltip verification for "Latest distribution" field'),
      async ({ widgetService, csmSDK }) => {
        const latestRewardsDistribution =
          widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

        const nodeOperatorId = await widgetService.extractNodeOperatorId();
        const lastRewards = await csmSDK.rewards.getOperatorRewardsInLastReport(
          BigInt(nodeOperatorId),
        );
        const timestamps = await csmSDK.rewards.getLastReportTimestamps();
        test.skip(
          !lastRewards || !timestamps,
          'No rewards in the last report for this operator',
        );
        if (!lastRewards) return;

        const { lastReport } = await csmSDK.frame.getInfo();
        const tooltip = await widgetService.dashboardPage.openTooltip(
          latestRewardsDistribution.infoIcon,
        );

        await expect(tooltip).toContainText(
          `Report frame: ${formatDate(timestamps?.start)} — ${formatDate(lastReport)}`,
        );

        const { validatorsCount, validatorsOverThresholdCount, threshold } =
          lastRewards;
        if (validatorsCount) {
          await expect(tooltip).toContainText(
            `Keys over threshold: ${validatorsOverThresholdCount}/${validatorsCount}`,
          );
        } else {
          await expect(tooltip).toContainText(
            'You had no active keys during the latest rewards frame',
          );
        }
        if (threshold) {
          await expect(tooltip).toContainText(
            `Threshold: ${formatPercent(threshold)}`,
          );
        }
      },
    );
    test(
      qase(137, 'Upcoming Rewards Distribution Verification'),
      async ({ widgetService, csmSDK }) => {
        const latestRewardsDistribution =
          widgetService.dashboardPage.bondRewards.latestRewardsDistribution;

        const { lastReport, nextReport } = await csmSDK.frame.getInfo();
        const timestamps = await csmSDK.rewards.getLastReportTimestamps();
        test.skip(
          !timestamps || isDayInPast(nextReport),
          'No report yet or oracle report is delayed',
        );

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
          const expectedDaysText =
            expectedDays === 0
              ? 'Today'
              : `In ~${expectedDays} ${expectedDays === 1 ? 'day' : 'days'}`;

          await expect(latestRewardsDistribution.expectedDays).toHaveText(
            expectedDaysText,
          );
        });
      },
    );
  },
);
