import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PATH } from 'consts/urls';
import type { ShowFlagsState, ShowRule } from 'shared/hooks';
import { evalRoute } from './gate-verdict';
import { resolveTerminal, type TerminalResult } from './route-terminal';
import { ROUTES } from './routes';

type Assignment = Map<ShowRule, boolean | undefined>;
type Outcome = PATH | 'pending' | 'loop';
type Leaf = {
  start: PATH;
  latched: boolean;
  assignment: Assignment;
  outcome: Outcome;
};

class Need extends Error {
  constructor(readonly rule: ShowRule) {
    super(rule);
  }
}

// Throws Need for a flag the explorer has not branched on yet
const symbolicState = (assignment: Assignment) =>
  new Proxy({} as ShowFlagsState, {
    get: (_, rule: ShowRule) => {
      if (!assignment.has(rule)) throw new Need(rule);
      return assignment.get(rule);
    },
  });

// Branches true/false/pending on exactly the flags the redirect chain reads
const explore = (
  start: PATH,
  latched: boolean,
  assignment: Assignment = new Map(),
): Leaf[] => {
  const state = symbolicState(assignment);
  const seen = new Set<PATH>();
  const leaf = (outcome: Outcome): Leaf[] => [
    { start, latched, assignment, outcome },
  ];
  let current = start;
  while (!seen.has(current)) {
    seen.add(current);
    let verdict;
    try {
      verdict = evalRoute(current, state, latched && current === start);
    } catch (error) {
      if (!(error instanceof Need)) throw error;
      return ([true, false, undefined] as const).flatMap((value) =>
        explore(start, latched, new Map(assignment).set(error.rule, value)),
      );
    }
    if (verdict.status === 'ok') return leaf(current);
    if (verdict.status === 'pending') return leaf('pending');
    current = verdict.to;
  }
  return leaf('loop');
};

const PATHS = Object.values(PATH);
const LEAVES = PATHS.flatMap((path) => [
  ...explore(path, false),
  ...(ROUTES[path]?.some((step) => step.once) ? explore(path, true) : []),
]);
const LOADED = LEAVES.filter(
  ({ assignment }) => ![...assignment.values()].includes(undefined),
);

// Unassigned flags read false; `blank` (or every flag) is still loading
const concrete = (
  assignment: Assignment,
  blank?: ShowRule | 'all',
): ShowFlagsState =>
  new Proxy({} as ShowFlagsState, {
    get: (_, rule: ShowRule) =>
      blank === 'all' || rule === blank
        ? undefined
        : (assignment.get(rule) ?? false),
  });

const expectedTerminal = (outcome: PATH | 'pending'): TerminalResult =>
  outcome === 'pending'
    ? { status: 'pending' }
    : { status: 'ready', path: outcome };

const describeLeaf = ({ start, latched, assignment }: Leaf) =>
  `${start}${latched ? ' (latched)' : ''} [${[...assignment]
    .map(([rule, value]) => `${rule}=${value ?? 'pending'}`)
    .join(' ')}]`;

const latchedPaths = (): PATH[] => {
  const found: PATH[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx$/.test(entry.name)) {
        const source = readFileSync(full, 'utf8');
        for (const [, props] of source.matchAll(/<PageGate\b([^>]*)>/g)) {
          const key = /\bpath=\{PATH\.(\w+)\}/.exec(props)?.[1];
          if (key && /\blatch\b(?!=)/.test(props)) {
            found.push(PATH[key as keyof typeof PATH]);
          }
        }
      }
    }
  };
  walk(join(process.cwd(), 'pages'));
  return found;
};

describe('route graph, every assignment of the flags the routes read', () => {
  it('never loops', () => {
    expect(
      LEAVES.filter(({ outcome }) => outcome === 'loop').map(describeLeaf),
    ).toEqual([]);
  });

  it('agrees with resolveTerminal and rests on a page that passes its own steps', () => {
    const violations: string[] = [];
    for (const leaf of LOADED) {
      if (leaf.latched || leaf.outcome === 'loop') continue;
      const state = concrete(leaf.assignment);
      const terminal = resolveTerminal(leaf.start, state);
      const passes =
        terminal.status !== 'ready' ||
        evalRoute(terminal.path, state, false).status === 'ok';
      if (
        !passes ||
        JSON.stringify(terminal) !==
          JSON.stringify(expectedTerminal(leaf.outcome))
      ) {
        violations.push(describeLeaf(leaf));
      }
    }
    expect(violations).toEqual([]);
  });

  it('is pending or unchanged when any read flag, or all of them, is still loading', () => {
    const violations: string[] = [];
    for (const leaf of LOADED) {
      if (leaf.latched || leaf.outcome === 'loop') continue;
      const expected = JSON.stringify(expectedTerminal(leaf.outcome));
      for (const blank of [...leaf.assignment.keys(), 'all' as const]) {
        const got = resolveTerminal(
          leaf.start,
          concrete(leaf.assignment, blank),
        );
        if (got.status !== 'pending' && JSON.stringify(got) !== expected) {
          violations.push(`${describeLeaf(leaf)} blank ${blank}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps a non-once step on every page that latches', () => {
    const paths = latchedPaths();
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      expect(ROUTES[path]?.some((step) => !step.once)).toBe(true);
    }
  });

  it('latches every page that has a once step', () => {
    const latched = new Set(latchedPaths());
    const onceless = PATHS.filter(
      (path) => ROUTES[path]?.some((step) => step.once) && !latched.has(path),
    );
    expect(onceless).toEqual([]);
  });
});
