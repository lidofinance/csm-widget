import { qase } from 'playwright-qase-reporter/playwright';
import { expect } from '@playwright/test';
import { test } from '../../test.fixture';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { KeysPage } from 'tests/csm-widget/pages';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';
import { Tags } from 'tests/shared/consts/common.const';

const keysStatusesExpectedComments = [
  {
    status: 'Invalid',
    defaultCommentText: 'Remove the key',
    commentTextWithStrikes: undefined,
  },
  {
    status: 'Unchecked',
    defaultCommentText:
      'Resolve the issues with all keys in Duplicated and Invalid statuses',
    commentTextWithStrikes: undefined,
  },
  {
    status: 'Active',
    defaultCommentText: undefined,
    commentTextWithStrikes: 'Check out tips on how to improve your performance',
  },
  {
    status: 'Withdrawn',
    defaultCommentText: undefined,
    commentTextWithStrikes: undefined,
  },
  // @TODO: Should to add more test data for other statuses
];

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(
  ...suite({
    epic: EPIC.keys,
    feature: 'View keys',
    story: 'Key statuses',
  }),
  async () => {
    let keysPage: KeysPage;

    test.beforeEach(async ({ widgetService }) => {
      keysPage = new KeysPage(widgetService.page);
      await keysPage.keysView.open();
      await keysPage.keysView.table.waitFor({ state: 'visible' });
    });

    test(
      qase(148, 'Verification of displayed key statuses'),
      { tag: Tags.smoke },
      async () => {
        const keysList = await keysPage.keysView.getAllTableRows();

        await test.step('Check each column for all keys', async () => {
          for (const key of keysList) {
            await expect(
              key.pubkeyCell,
              'Expected that value of pubkley cell wont be empty.',
            ).not.toBeEmpty();
            await expect(
              key.statusCell,
              'Expected that value of status cell wont be empty.',
            ).not.toBeEmpty();
            await expect(
              key.strikesDots,
              'Expected that strikes value  wont be empty.',
            ).toHaveAttribute('aria-label', /^\d+\/\d+ strikes$/);
          }
        });
      },
    );

    keysStatusesExpectedComments.forEach((statusExpectedCommentData) => {
      test(
        qase(
          248,
          `Verification comments of keys with "${statusExpectedCommentData.status}" status`,
        ),
        async () => {
          const keyRow = await keysPage.keysView.getRowByStatus(
            statusExpectedCommentData.status,
          );
          test.skip(
            !keyRow,
            `There is no key with ${statusExpectedCommentData.status} status`,
          );

          const strikesCount =
            await keyRow?.strikesDots.getAttribute('aria-label');
          // @ts-expect-error keyRow is checked by test.skip
          const statusCommentCell = keyRow.statusCommentCell;

          if (strikesCount?.startsWith('0/')) {
            await test.step('Check comment for key without strikes', async () => {
              if (statusExpectedCommentData.defaultCommentText) {
                await expect(statusCommentCell).toContainText(
                  statusExpectedCommentData.defaultCommentText,
                );
              } else {
                await expect(statusCommentCell).not.toBeVisible();
              }
            });
          } else {
            await test.step('Check comment for key with strikes', async () => {
              if (statusExpectedCommentData.commentTextWithStrikes) {
                await expect(statusCommentCell).toContainText(
                  statusExpectedCommentData.commentTextWithStrikes,
                );
              } else {
                await expect(statusCommentCell).not.toBeVisible();
              }
            });
          }
        },
      );
    });
  },
);
