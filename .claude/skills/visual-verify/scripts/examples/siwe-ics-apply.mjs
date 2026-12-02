#!/usr/bin/env node
// SIWE sign-in + ICS apply on a local anvil fork with a local survey-api (setup: verify-where fork-setup.md).
//   node .claude/skills/visual-verify/scripts/examples/siwe-ics-apply.mjs [--url <app>] [--anvil-account 2] [--survey-api http://localhost:3003] [--submit]
// Without --submit stops at the rendered apply form. --submit fills nothing (socials are optional), submits and
// checks GET /ics/status on the API. Writes to the survey-api DB only; the fork is not mutated.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectAs, siweSignIn, settle, log } from '../lib.mjs';

const SHOTS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.cache', 'shots');
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf(`--${n}`);
  return i === -1 ? d : argv[i + 1];
};
const surveyApiUrl = flag('survey-api', 'http://localhost:3003');
await fetch(surveyApiUrl).catch((e) => {
  throw new Error(
    `survey API ${surveyApiUrl} unreachable (${e.cause?.code ?? e.message}): start it per verify-where fork-setup.md#local-survey-api--siwe`,
  );
});
mkdirSync(SHOTS, { recursive: true });

const { context, page, address } = await connectAs({
  fork: true,
  anvilAccount: Number(flag('anvil-account', '2')),
  surveyApiUrl,
  flags: { icsApplyForm: true },
  origin: flag('url'),
  route: '/type/ics-apply',
  timeout: 120000,
});
try {
  await page.getByTestId('signInForm').waitFor({ timeout: 60000 });
  const token = await siweSignIn(page);
  log('token', token.slice(0, 20) + '…');
  const form = page.getByTestId('applyForm');
  await form.waitFor({ timeout: 30000 });
  await settle(page, 1000);
  await page.screenshot({ path: join(SHOTS, 'siwe-ics-apply-form.png') });
  log('apply form rendered for', address);

  if (argv.includes('--submit')) {
    await page.getByTestId('submitBtn').click();
    await page.getByText('Your application has been submitted').waitFor({ timeout: 30000 });
    await page.screenshot({ path: join(SHOTS, 'siwe-ics-apply-submitted.png') });
    const res = await fetch(`${surveyApiUrl}/ics/status`, { headers: { Authorization: token } });
    log('GET /ics/status', res.status, (await res.text()).slice(0, 300));
  }
} finally {
  await context.close();
}
