import { Link } from '@lidofinance/lido-ui';
import { FC } from 'react';

const TRANSITION_PLAN_LINK =
  'https://research.lido.fi/t/lido-core-staking-pqai-plan/12348/10';

export const PAUSE_TITLE =
  'CSM is temporarily paused in preparation for Ethereum’s PQ transition';

export const NewOperatorText: FC = () => (
  <>
    <p>
      New operator registrations are currently disabled to ensure a smooth
      transition to post-quantum cryptography. Registrations may reopen sometime
      after the Izar hard fork.
    </p>
    <p>Stay tuned for updates!</p>
    <p>
      <Link href={TRANSITION_PLAN_LINK}>Learn more about the transition</Link>
    </p>
  </>
);

export const OperatorText: FC = () => (
  <>
    <p>
      New validator key uploads are temporarily disabled as a planned precaution
      to ensure a smooth transition to post-quantum cryptography.
    </p>
    <p>
      Your existing validators can continue earning rewards. To prepare for the
      transition:
    </p>
    <ul>
      <li>
        <strong>Update your clients</strong> for January 7, January 26, and the
        upcoming Izar hard fork.
      </li>
      <li>
        <strong>Generate PQ keys</strong> for every validator once the final key
        generation tool is available.
      </li>
      <li>
        <strong>Register PQ material</strong> as soon as registrations open
        (expected January 20–22).
      </li>
    </ul>
    <p>
      If you are not confident you can complete PQ registration in time, exit
      your validators ASAP. Validators that are neither PQ-registered nor fully
      withdrawable by Izar will have their stake locked for approximately 73
      days.
    </p>
    <p>
      You can continue claiming rewards and trigger validator exits via EIP-7002
      before Izar. Make sure to report completed validator withdrawals before
      Izar to avoid having your bond locked until Lido’s core upgrade.
    </p>
    <p>
      <Link href={TRANSITION_PLAN_LINK}>Read the full transition plan</Link>
    </p>
  </>
);
