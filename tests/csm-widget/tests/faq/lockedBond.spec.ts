import { qase } from 'playwright-qase-reporter/playwright';
import { expect } from '@playwright/test';
import { PRESETS } from 'tests/csm-widget/config/walletSetup';
import { FAQ_LOCKED_BOND } from 'tests/csm-widget/consts/faq.const';
import { EPIC, suite } from 'tests/csm-widget/consts/qase.const';
import { test } from '../test.fixture';

test.use({ secretPhrase: PRESETS.FULL_OPERATOR.secretPhrase });

test.describe(...suite({ epic: EPIC.faq, story: 'Locked bond' }), () => {
  test.beforeAll(async ({ widgetService }) => {
    // no locked bond on the preset, so the page shows no lockedBondRow to wait on
    await widgetService.page.goto('/bond/unlock');
    await widgetService.faq.open();
  });

  test(
    qase(620, 'Should show sections in order'),
    async ({ widgetService }) => {
      const { faq } = widgetService;

      await test.step('Check section titles', async () => {
        await expect(faq.titles).toHaveCount(FAQ_LOCKED_BOND.length);
        await expect(faq.titles).toContainText(
          FAQ_LOCKED_BOND.map((s) => s.title),
        );
      });

      await test.step('Check all sections are collapsed', async () => {
        for (const section of FAQ_LOCKED_BOND) {
          await expect(
            faq.getItem(section.title).toggle,
            `"${section.title}" expanded state`,
          ).toHaveAttribute('aria-expanded', 'false');
        }
      });
    },
  );

  FAQ_LOCKED_BOND.forEach((section) => {
    test(
      qase(section.qaseId, `Should show "${section.title}" answer`),
      async ({ widgetService }) => {
        const item = widgetService.faq.getItem(section.title);

        await item.expand();

        await test.step('Check section is expanded', async () => {
          await expect(item.toggle).toHaveAttribute('aria-expanded', 'true');
          await expect(item.content).toBeVisible();
        });

        await test.step('Check answer text', async () => {
          // innerText keeps a break between paragraphs, textContent glues them
          await expect.soft(item.content).toHaveText(section.text, {
            useInnerText: true,
          });
        });

        await test.step('Check links', async () => {
          for (const { name, url } of section.links) {
            await expect(item.getLink(name), `"${name}" link`).toHaveAttribute(
              'href',
              url,
            );
          }
        });

        await item.collapse();

        await test.step('Check section is collapsed', async () => {
          await expect(item.toggle).toHaveAttribute('aria-expanded', 'false');
          await expect(item.content).not.toBeVisible();
        });
      },
    );
  });
});
