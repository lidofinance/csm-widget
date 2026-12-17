#!/usr/bin/env node
// Scripted tx flow on a local anvil fork: add 0.5 ETH bond as CSM operator #4 and wait for the success modal.
// Copy as a starting point for other tx forms. Needs the fork (fork.env port) + the app pointed at it.
//   node scripts/examples/fork-add-bond.mjs [--url <app>] [--module csm] [--operator 4] [--signing approve|reject|error|prompt]
// Mutates the fork with --signing approve: wrap with `cast rpc evm_snapshot` / `evm_revert <id>` on the shared fork.
// verify.mjs only screenshots; tx-outcome states (reject, error, pending) need a script like this one.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectAs, confirmOperatorIfAsked, settle, log } from '../lib.mjs';

const SHOTS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.cache', 'shots');

const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf(`--${n}`);
  return i === -1 ? d : argv[i + 1];
};

const { context, page } = await connectAs({
  fork: true,
  signing: flag('signing'),
  operatorId: flag('operator', '4'),
  module: flag('module'),
  origin: flag('url'),
  route: '/bond/add',
});
mkdirSync(SHOTS, { recursive: true });
try {
  const form = page.getByTestId('addBondForm');
  await form.getByTestId('tokenSelectTrigger').click();
  await page.getByTestId('tokenOption-ETH').click();
  await form.locator('input[name="bondAmount"]').fill('0.5');
  await settle(page, 1000);
  await form.locator('button[type="submit"]').click();
  await confirmOperatorIfAsked(page);
  const outcome = page.getByText(/new balance is|reject|denied|error|failed/i).first();
  await outcome.waitFor({ timeout: 60000 }).catch(async (e) => {
    await page.screenshot({ path: flag('out', join(SHOTS, 'fork-add-bond.png')).replace(/\.png$/, '-FAILED.png') });
    throw e;
  });
  log('outcome modal:', (await page.getByRole('dialog').first().innerText()).replace(/\s+/g, ' ').slice(0, 200));
  await page.screenshot({ path: flag('out', join(SHOTS, 'fork-add-bond.png')) });
} finally {
  await context.close();
}
