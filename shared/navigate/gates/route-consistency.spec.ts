import { PATH } from 'consts/urls';
import type { ShowRule } from 'shared/hooks';
import { evalGuards, ROUTE_GUARDS } from './route-guards';
import { ROUTE_RESOLUTION } from './route-resolution';
import { resolveTerminal } from './route-terminal';
import { buildStates, simulateLoad, trueFlags } from './test-helpers';

vi.setConfig({ testTimeout: 30_000 });

const STATES = buildStates();
const PATHS = Object.values(PATH);

describe('route guards + route resolution consistency', () => {
  it('resolves every path to an accessible page', () => {
    const violations: string[] = [];
    for (const flags of STATES) {
      for (const path of PATHS) {
        const terminal = resolveTerminal(path, flags);
        if (terminal.status !== 'ready') {
          violations.push(`${path} not ready [${trueFlags(flags)}]`);
        } else if (
          evalGuards(ROUTE_GUARDS[terminal.path] ?? [], flags).status !== 'ok'
        ) {
          violations.push(
            `${path} -> blocked ${terminal.path} [${trueFlags(flags)}]`,
          );
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('never loops (every direct load settles)', () => {
    const violations: string[] = [];
    for (const flags of STATES) {
      for (const path of PATHS) {
        if (simulateLoad(path, flags).looped) {
          violations.push(`${path} [${trueFlags(flags)}]`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('rests a direct load where <Navigate> would land', () => {
    const violations = new Set<string>();
    for (const flags of STATES) {
      for (const path of PATHS) {
        const navigate = resolveTerminal(path, flags);
        const direct = simulateLoad(path, flags);
        if (navigate.status === 'ready' && navigate.path !== direct.terminal) {
          violations.add(
            `${path}: navigate->${navigate.path} direct->${direct.terminal}`,
          );
        }
      }
    }
    expect([...violations].sort()).toEqual([]);
  });

  it('declares exactly the flags each resolution rule reads', () => {
    const violations: string[] = [];
    for (const [path, entry] of Object.entries(ROUTE_RESOLUTION)) {
      const everRead = new Set<string>();
      for (const flags of STATES) {
        const tracked = new Proxy(flags, {
          get: (target, prop) => {
            if (typeof prop === 'string') everRead.add(prop);
            return target[prop as ShowRule];
          },
        });
        entry.resolve(tracked);
      }
      for (const read of everRead) {
        if (!entry.deps.includes(read as ShowRule)) {
          violations.push(`${path} reads ${read} (missing from deps)`);
        }
      }
      for (const dep of entry.deps) {
        if (!everRead.has(dep)) violations.push(`${path} never reads ${dep}`);
      }
    }
    expect(violations.sort()).toEqual([]);
  });
});
