import { PATH } from 'consts/urls';
import type { ShowFlagsState } from 'shared/hooks';
import { resolveNavigable, resolveTerminal } from './route-terminal';
import {
  buildStates,
  makeFlags,
  simulateLoad,
  trueFlags,
} from './test-helpers';

vi.setConfig({ testTimeout: 30_000 });

const STATES = buildStates();
const PATHS = Object.values(PATH);

describe('page-load redirects', () => {
  it('pushes at most once loading any page in any reachable state', () => {
    const tooMany: string[] = [];
    for (const flags of STATES) {
      for (const entry of PATHS) {
        const { pushes } = simulateLoad(entry, flags);
        if (pushes > 1) {
          tooMany.push(`${entry}: ${pushes} pushes [${trueFlags(flags)}]`);
        }
      }
    }
    expect(tooMany).toEqual([]);
  });

  it('lands a claimer-only wallet on the claim page in one push', () => {
    const flags = makeFlags({
      IS_CSM: true,
      IS_CSM_FAMILY: true,
      IS_CSM_FAMILY_SCOPE: true,
      IS_CONNECTED_WALLET: true,
      HAS_CLAIMER_ROLE: true,
      HAS_ANY_ROLE: true,
    });
    expect(simulateLoad(PATH.BOND_ADD, flags)).toMatchObject({
      terminal: PATH.BOND_CLAIM,
      pushes: 1,
    });
  });

  it('holds the splash while a flag on the chain is still loading', () => {
    const state: ShowFlagsState = {
      ...makeFlags({ IS_CSM: true, IS_CONNECTED_WALLET: true }),
      HAS_MANAGER_ROLE: undefined,
      HAS_REWARDS_ROLE: undefined,
    };
    expect(simulateLoad(PATH.KEYS, state).pushes).toBe(0);
    expect(resolveTerminal(PATH.KEYS, state)).toEqual({ status: 'pending' });
  });
});

describe('resolveNavigable', () => {
  const loaded = makeFlags({
    IS_CSM: true,
    IS_CONNECTED_WALLET: true,
    NOT_NODE_OPERATOR: true,
  });

  it('collapses to the terminal once flags are loaded', () => {
    expect(resolveNavigable(PATH.KEYS_SUBMIT, loaded)).toBe(PATH.HOME);
  });

  it('keeps the path unchanged while the chain loads', () => {
    const state: ShowFlagsState = { ...loaded, CAN_CREATE: undefined };
    expect(resolveTerminal(PATH.KEYS_SUBMIT, state)).toEqual({
      status: 'pending',
    });
    expect(resolveNavigable(PATH.KEYS_SUBMIT, state)).toBe(PATH.KEYS_SUBMIT);
  });
});
