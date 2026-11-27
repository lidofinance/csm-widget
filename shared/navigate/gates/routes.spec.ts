import { PATH } from 'consts/urls';
import type { ShowFlags } from 'shared/hooks';
import { evalRoute } from './gate-verdict';
import { resolveTerminal } from './route-terminal';
import { ROUTES } from './routes';
import { makeFlags } from './test-helpers';

const MANAGER: Partial<ShowFlags> = {
  IS_CONNECTED_WALLET: true,
  IS_NODE_OPERATOR: true,
  HAS_MANAGER_ROLE: true,
  HAS_ANY_ROLE: true,
};
const REWARDS: Partial<ShowFlags> = {
  IS_CONNECTED_WALLET: true,
  IS_NODE_OPERATOR: true,
  HAS_REWARDS_ROLE: true,
  HAS_ANY_ROLE: true,
};
const CLAIMER: Partial<ShowFlags> = {
  IS_CONNECTED_WALLET: true,
  HAS_CLAIMER_ROLE: true,
  HAS_ANY_ROLE: true,
};
const CSM: Partial<ShowFlags> = {
  IS_CSM: true,
  IS_CSM_FAMILY: true,
  IS_CSM_FAMILY_SCOPE: true,
};
const WALLET: Partial<ShowFlags> = {
  IS_CONNECTED_WALLET: true,
  NOT_NODE_OPERATOR: true,
  IS_CSM_FAMILY_SCOPE: true,
};

const landing = (path: PATH, overrides: Partial<ShowFlags>) => {
  const terminal = resolveTerminal(path, makeFlags(overrides));
  return terminal.status === 'ready' ? terminal.path : terminal.status;
};

describe('create', () => {
  const creatable = { ...WALLET, CAN_CREATE: true };

  it('sends an operator who cannot create to their keys', () => {
    expect(landing(PATH.CREATE, { ...MANAGER, ...CSM })).toBe(PATH.KEYS);
  });

  it.each([
    'CAN_CREATE_0X01',
    'CAN_CREATE_ICS',
    'CAN_CREATE_IDVTC',
    'CAN_CREATE_0X02',
  ] as const)('keeps /create when only %s is set', (flag) => {
    expect(landing(PATH.CREATE, { ...creatable, [flag]: true })).toBe(
      PATH.CREATE,
    );
  });

  it('keeps /create when several types are creatable', () => {
    expect(
      landing(PATH.CREATE, {
        ...creatable,
        CAN_CREATE_0X01: true,
        CAN_CREATE_0X02: true,
      }),
    ).toBe(PATH.CREATE);
  });

  it('keeps /create for apply options, with or without CM', () => {
    const apply = { ...creatable, HAS_APPLY_OPTIONS: true };
    expect(landing(PATH.CREATE, { ...apply, CAN_CREATE_0X01: true })).toBe(
      PATH.CREATE,
    );
    expect(landing(PATH.CREATE, { ...apply, CAN_CREATE_CM: true })).toBe(
      PATH.CREATE,
    );
  });

  it('sends a CM-only wallet to /create/cm', () => {
    expect(landing(PATH.CREATE, { ...creatable, CAN_CREATE_CM: true })).toBe(
      PATH.CREATE_CM,
    );
  });

  it('keeps /create when CM and 0x01 are both creatable', () => {
    expect(
      landing(PATH.CREATE, {
        ...creatable,
        CAN_CREATE_CM: true,
        CAN_CREATE_0X01: true,
      }),
    ).toBe(PATH.CREATE);
  });

  it('sends a wallet that cannot create home', () => {
    expect(landing(PATH.CREATE, WALLET)).toBe(PATH.HOME);
  });
});

describe('keys', () => {
  it.each([
    ['manager', MANAGER],
    ['rewards-only', REWARDS],
  ])('keeps the hub and delete for a %s wallet', (_, role) => {
    expect(landing(PATH.KEYS, { ...role, ...CSM })).toBe(PATH.KEYS);
    expect(landing(PATH.KEYS_DELETE, { ...role, ...CSM })).toBe(
      PATH.KEYS_DELETE,
    );
  });

  it('sends a wallet without a role to create', () => {
    const flags = { ...WALLET, CAN_CREATE: true, CAN_CREATE_0X01: true };
    expect(landing(PATH.KEYS, flags)).toBe(PATH.CREATE);
    expect(landing(PATH.KEYS_DELETE, flags)).toBe(PATH.CREATE);
  });

  it('keeps submit for a manager and sends a rewards-only wallet to the hub', () => {
    expect(landing(PATH.KEYS_SUBMIT, { ...MANAGER, ...CSM })).toBe(
      PATH.KEYS_SUBMIT,
    );
    expect(landing(PATH.KEYS_SUBMIT, { ...REWARDS, ...CSM })).toBe(PATH.KEYS);
  });
});

describe('bond', () => {
  it('keeps a claimer-only wallet inside the claim page', () => {
    for (const path of [
      PATH.BOND,
      PATH.BOND_CLAIM,
      PATH.BOND_ADD,
      PATH.BOND_UNLOCK,
    ]) {
      expect(landing(path, { ...CLAIMER, ...CSM })).toBe(PATH.BOND_CLAIM);
    }
  });

  it('keeps a role holder on the requested bond page', () => {
    expect(landing(PATH.BOND, { ...MANAGER, ...CSM })).toBe(PATH.BOND);
    expect(landing(PATH.BOND, { ...REWARDS, ...CSM })).toBe(PATH.BOND);
    expect(landing(PATH.BOND_ADD, { ...MANAGER, ...CSM })).toBe(PATH.BOND_ADD);
    expect(landing(PATH.BOND_UNLOCK, { ...MANAGER, ...CSM })).toBe(
      PATH.BOND_UNLOCK,
    );
  });

  it('sends a wallet with no role home', () => {
    for (const path of [PATH.BOND, PATH.BOND_CLAIM, PATH.BOND_ADD]) {
      expect(landing(path, WALLET)).toBe(PATH.HOME);
    }
  });
});

describe('settings', () => {
  it('keeps the hub for a manager or rewards wallet', () => {
    expect(landing(PATH.SETTINGS, { ...MANAGER, ...CSM })).toBe(PATH.SETTINGS);
    expect(landing(PATH.SETTINGS, { ...REWARDS, ...CSM })).toBe(PATH.SETTINGS);
  });

  it('sends claimer-only wallets and invitees to the inbox', () => {
    expect(landing(PATH.SETTINGS, { ...CLAIMER, ...CSM })).toBe(
      PATH.SETTINGS_INBOX,
    );
    expect(landing(PATH.SETTINGS, WALLET)).toBe(PATH.SETTINGS_INBOX);
  });

  it('keeps metadata settings for CM operators only', () => {
    const cm = { ...MANAGER, IS_CM: true };
    expect(landing(PATH.SETTINGS_METADATA, cm)).toBe(PATH.SETTINGS_METADATA);
    expect(landing(PATH.SETTINGS_METADATA, { ...MANAGER, ...CSM })).toBe(
      PATH.SETTINGS,
    );
  });
});

describe('type claim pages', () => {
  const owner = { ...MANAGER, ...CSM, HAS_OWNER_ROLE: true };

  it('keeps an owner eligible to claim on the claim page', () => {
    expect(
      landing(PATH.TYPE_ICS_CLAIM, { ...owner, CAN_CLAIM_ICS: true }),
    ).toBe(PATH.TYPE_ICS_CLAIM);
    expect(
      landing(PATH.TYPE_IDVTC_CLAIM, { ...owner, CAN_CLAIM_IDVTC: true }),
    ).toBe(PATH.TYPE_IDVTC_CLAIM);
  });

  it('falls back to the type system page when apply is enabled', () => {
    const apply = { ...owner, ICS_APPLY_ENABLED: true };
    expect(landing(PATH.TYPE_ICS_CLAIM, apply)).toBe(PATH.TYPE_ICS_SYSTEM);
    expect(landing(PATH.TYPE_IDVTC_CLAIM, apply)).toBe(
      PATH.TYPE_IDVTC_DESCRIPTION,
    );
  });

  it('falls back to home when apply is disabled', () => {
    expect(landing(PATH.TYPE_ICS_CLAIM, owner)).toBe(PATH.HOME);
    expect(landing(PATH.TYPE_IDVTC_CLAIM, owner)).toBe(PATH.HOME);
  });

  it('redirects a non-CSM operator off the claim page', () => {
    expect(
      landing(PATH.TYPE_ICS_CLAIM, {
        ...MANAGER,
        IS_CM: true,
        CAN_CLAIM_ICS: true,
      }),
    ).toBe(PATH.HOME);
  });
});

describe('latched pages', () => {
  it('redirects a latched claim page when the module check fails', () => {
    const state = makeFlags({ ...MANAGER, IS_CM: true });
    expect(evalRoute(PATH.TYPE_ICS_CLAIM, state, true)).toEqual({
      status: 'redirect',
      to: PATH.HOME,
    });
  });

  it('keeps a latched create page when CAN_CREATE_* flips false', () => {
    const state = makeFlags({ IS_CONNECTED_WALLET: true });
    expect(evalRoute(PATH.CREATE_ICS, state, true)).toEqual({ status: 'ok' });
    expect(evalRoute(PATH.CREATE_ICS, state, false)).toEqual({
      status: 'redirect',
      to: PATH.CREATE,
    });
  });

  it('keeps a latched claim page when CAN_CLAIM_ICS flips false', () => {
    const state = makeFlags({ ...MANAGER, ...CSM, HAS_OWNER_ROLE: true });
    expect(evalRoute(PATH.TYPE_ICS_CLAIM, state, true)).toEqual({
      status: 'ok',
    });
  });

  it('still redirects a latched create page when the wallet disconnects', () => {
    expect(evalRoute(PATH.CREATE_ICS, makeFlags(), true)).toMatchObject({
      status: 'redirect',
    });
  });
});

type Case = [path: PATH, who: string, flags: Partial<ShowFlags>, to: PATH];

const CSM_OP = { ...MANAGER, ...CSM };
const CM_OP = { ...MANAGER, IS_CM: true };
const CSM_OWNER = { ...CSM_OP, HAS_OWNER_ROLE: true };
const NEW_WALLET = { ...WALLET, CAN_CREATE: true, CAN_CREATE_0X01: true };
const CREATE_DENIED = { ...WALLET, CAN_CREATE: true, CAN_CREATE_0X02: true };

const ALLOWED: Case[] = [
  [PATH.CSM, 'wallet without operator', WALLET, PATH.CSM],
  [PATH.CREATE, 'wallet that can create', NEW_WALLET, PATH.CREATE],
  [PATH.CREATE_0x01, 'can create 0x01', NEW_WALLET, PATH.CREATE_0x01],
  [
    PATH.CREATE_ICS,
    'can create ICS',
    { ...WALLET, CAN_CREATE_ICS: true },
    PATH.CREATE_ICS,
  ],
  [
    PATH.CREATE_IDVTC,
    'can create IDVTC',
    { ...WALLET, CAN_CREATE_IDVTC: true },
    PATH.CREATE_IDVTC,
  ],
  [PATH.CREATE_0x02, 'can create 0x02', CREATE_DENIED, PATH.CREATE_0x02],
  [
    PATH.CREATE_CM,
    'can create CM',
    { ...WALLET, CAN_CREATE_CM: true },
    PATH.CREATE_CM,
  ],
  [PATH.KEYS, 'operator', CSM_OP, PATH.KEYS],
  [PATH.KEYS_DELETE, 'operator', CSM_OP, PATH.KEYS_DELETE],
  [PATH.KEYS_SUBMIT, 'manager', CSM_OP, PATH.KEYS_SUBMIT],
  [PATH.KEYS_NORMALIZE, 'CSM family operator', CSM_OP, PATH.KEYS_NORMALIZE],
  [PATH.BOND, 'manager', MANAGER, PATH.BOND],
  [PATH.BOND_ADD, 'manager', MANAGER, PATH.BOND_ADD],
  [PATH.BOND_UNLOCK, 'manager', MANAGER, PATH.BOND_UNLOCK],
  [PATH.BOND_CLAIM, 'claimer', CLAIMER, PATH.BOND_CLAIM],
  [PATH.SETTINGS, 'manager', MANAGER, PATH.SETTINGS],
  [
    PATH.SETTINGS_REWARDS_ADDRESS,
    'manager',
    MANAGER,
    PATH.SETTINGS_REWARDS_ADDRESS,
  ],
  [
    PATH.SETTINGS_MANAGER_ADDRESS,
    'manager',
    MANAGER,
    PATH.SETTINGS_MANAGER_ADDRESS,
  ],
  [PATH.SETTINGS_CLAIMER, 'manager', MANAGER, PATH.SETTINGS_CLAIMER],
  [PATH.SETTINGS_SPLITS, 'manager', MANAGER, PATH.SETTINGS_SPLITS],
  [PATH.SETTINGS_INBOX, 'connected wallet', WALLET, PATH.SETTINGS_INBOX],
  [
    PATH.SETTINGS_GENERAL,
    'CM operator with top-up toggle',
    { ...CM_OP, CAN_TOGGLE_TOP_UP: true },
    PATH.SETTINGS_GENERAL,
  ],
  [PATH.SETTINGS_METADATA, 'CM operator', CM_OP, PATH.SETTINGS_METADATA],
  [
    PATH.DELAYED_PENALTY,
    'reporter',
    { IS_CONNECTED_WALLET: true, EL_DELAYED_PENALTY_REPORTER: true },
    PATH.DELAYED_PENALTY_REPORT,
  ],
  [
    PATH.DELAYED_PENALTY_REPORT,
    'reporter',
    { IS_CONNECTED_WALLET: true, EL_DELAYED_PENALTY_REPORTER: true },
    PATH.DELAYED_PENALTY_REPORT,
  ],
  [
    PATH.DELAYED_PENALTY_CANCEL,
    'reporter',
    { IS_CONNECTED_WALLET: true, EL_DELAYED_PENALTY_REPORTER: true },
    PATH.DELAYED_PENALTY_CANCEL,
  ],
  [
    PATH.TOP_UP_ALLOCATION,
    'top-up enabler',
    { IS_CONNECTED_WALLET: true, EL_TOP_UP_ALLOCATION_ENABLER: true },
    PATH.TOP_UP_ALLOCATION,
  ],
  [PATH.MY_OPERATORS, 'operator', MANAGER, PATH.MY_OPERATORS],
  [PATH.GROUP, 'CM operator', CM_OP, PATH.GROUP],
  [
    PATH.IDVTC_DKG,
    'IDVTC operator',
    { ...MANAGER, IS_IDVTC: true },
    PATH.IDVTC_DKG,
  ],
  [
    PATH.IDVTC_MEMBERS,
    'IDVTC operator',
    { ...MANAGER, IS_IDVTC: true },
    PATH.IDVTC_MEMBERS,
  ],
  [PATH.SURVEYS, 'surveys active', { IS_SURVEYS_ACTIVE: true }, PATH.SURVEYS],
  [
    PATH.TYPE,
    'apply enabled',
    { IS_CSM_FAMILY_SCOPE: true, ICS_APPLY_ENABLED: true },
    PATH.TYPE,
  ],
  [
    PATH.TYPE_0X02,
    'family scope',
    { IS_CSM_FAMILY_SCOPE: true },
    PATH.TYPE_0X02,
  ],
  [
    PATH.TYPE_ICS_SYSTEM,
    'family scope',
    { IS_CSM_FAMILY_SCOPE: true },
    PATH.TYPE_ICS_SYSTEM,
  ],
  [
    PATH.TYPE_IDVTC_DESCRIPTION,
    'family scope',
    { IS_CSM_FAMILY_SCOPE: true },
    PATH.TYPE_IDVTC_DESCRIPTION,
  ],
  [
    PATH.TYPE_ICS_APPLY,
    'apply enabled',
    { IS_CSM_FAMILY_SCOPE: true, ICS_APPLY_ENABLED: true },
    PATH.TYPE_ICS_APPLY,
  ],
  [
    PATH.TYPE_IDVTC_APPLY,
    'apply enabled',
    { IS_CSM_FAMILY_SCOPE: true, ICS_APPLY_ENABLED: true },
    PATH.TYPE_IDVTC_APPLY,
  ],
  [
    PATH.TYPE_ICS_CLAIM,
    'owner that can claim',
    { ...CSM_OWNER, CAN_CLAIM_ICS: true },
    PATH.TYPE_ICS_CLAIM,
  ],
  [
    PATH.TYPE_IDVTC_CLAIM,
    'owner that can claim',
    { ...CSM_OWNER, CAN_CLAIM_IDVTC: true },
    PATH.TYPE_IDVTC_CLAIM,
  ],
];

const DENIED: Case[] = [
  [PATH.CSM, 'operator', CSM_OP, PATH.HOME],
  [PATH.CREATE, 'anonymous', {}, PATH.HOME],
  [PATH.CREATE, 'wallet that cannot create', WALLET, PATH.HOME],
  [PATH.CREATE_0x01, 'disconnected', { CAN_CREATE_0X01: true }, PATH.HOME],
  [PATH.CREATE_0x01, 'cannot create 0x01', CREATE_DENIED, PATH.CREATE],
  [PATH.CREATE_ICS, 'cannot create ICS', CREATE_DENIED, PATH.CREATE],
  [PATH.CREATE_IDVTC, 'cannot create IDVTC', CREATE_DENIED, PATH.CREATE],
  [PATH.CREATE_0x02, 'cannot create 0x02', NEW_WALLET, PATH.CREATE],
  [PATH.CREATE_CM, 'cannot create CM', NEW_WALLET, PATH.CREATE],
  [PATH.KEYS, 'wallet without operator', NEW_WALLET, PATH.CREATE],
  [PATH.KEYS_DELETE, 'wallet without operator', NEW_WALLET, PATH.CREATE],
  [
    PATH.KEYS_SUBMIT,
    'rewards-only operator',
    { ...REWARDS, ...CSM },
    PATH.KEYS,
  ],
  [PATH.KEYS_NORMALIZE, 'CM operator', CM_OP, PATH.KEYS],
  [PATH.KEYS_NORMALIZE, 'anonymous', {}, PATH.HOME],
  [PATH.BOND, 'wallet without operator', WALLET, PATH.HOME],
  [PATH.BOND_ADD, 'wallet without operator', WALLET, PATH.HOME],
  [PATH.BOND_UNLOCK, 'wallet without operator', WALLET, PATH.HOME],
  [PATH.BOND_ADD, 'claimer', CLAIMER, PATH.BOND_CLAIM],
  [PATH.BOND_CLAIM, 'wallet without role', WALLET, PATH.HOME],
  [PATH.SETTINGS, 'wallet without operator', WALLET, PATH.SETTINGS_INBOX],
  [
    PATH.SETTINGS_REWARDS_ADDRESS,
    'wallet without operator',
    WALLET,
    PATH.SETTINGS_INBOX,
  ],
  [
    PATH.SETTINGS_MANAGER_ADDRESS,
    'wallet without operator',
    WALLET,
    PATH.SETTINGS_INBOX,
  ],
  [PATH.SETTINGS_CLAIMER, 'claimer', CLAIMER, PATH.SETTINGS_INBOX],
  [PATH.SETTINGS_SPLITS, 'claimer', CLAIMER, PATH.SETTINGS_INBOX],
  [PATH.SETTINGS_INBOX, 'anonymous', {}, PATH.HOME],
  [PATH.SETTINGS_GENERAL, 'CSM operator', CSM_OP, PATH.SETTINGS],
  [
    PATH.SETTINGS_GENERAL,
    'CM operator without top-up toggle',
    CM_OP,
    PATH.HOME,
  ],
  [
    PATH.SETTINGS_GENERAL,
    'CM without operator',
    { IS_CM: true, CAN_TOGGLE_TOP_UP: true },
    PATH.HOME,
  ],
  [PATH.SETTINGS_METADATA, 'CSM operator', CSM_OP, PATH.SETTINGS],
  [PATH.SETTINGS_METADATA, 'CM without operator', { IS_CM: true }, PATH.HOME],
  [PATH.DELAYED_PENALTY, 'wallet that is not a reporter', WALLET, PATH.HOME],
  [
    PATH.DELAYED_PENALTY_REPORT,
    'wallet that is not a reporter',
    WALLET,
    PATH.HOME,
  ],
  [
    PATH.DELAYED_PENALTY_REPORT,
    'disconnected reporter',
    { EL_DELAYED_PENALTY_REPORTER: true },
    PATH.HOME,
  ],
  [
    PATH.DELAYED_PENALTY_CANCEL,
    'wallet that is not a reporter',
    WALLET,
    PATH.HOME,
  ],
  [PATH.TOP_UP_ALLOCATION, 'wallet that is not an enabler', WALLET, PATH.HOME],
  [
    PATH.TOP_UP_ALLOCATION,
    'disconnected enabler',
    { EL_TOP_UP_ALLOCATION_ENABLER: true },
    PATH.HOME,
  ],
  [PATH.MY_OPERATORS, 'wallet without operator', WALLET, PATH.HOME],
  [PATH.GROUP, 'CSM operator', CSM_OP, PATH.MY_OPERATORS],
  [PATH.GROUP, 'wallet without operator', WALLET, PATH.HOME],
  [PATH.IDVTC_DKG, 'non-IDVTC operator', CSM_OP, PATH.HOME],
  [
    PATH.IDVTC_DKG,
    'wallet without operator',
    { ...NEW_WALLET, IS_IDVTC: true },
    PATH.CREATE,
  ],
  [PATH.IDVTC_MEMBERS, 'non-IDVTC operator', CSM_OP, PATH.HOME],
  [
    PATH.IDVTC_MEMBERS,
    'wallet without operator',
    { ...NEW_WALLET, IS_IDVTC: true },
    PATH.CREATE,
  ],
  [PATH.SURVEYS, 'surveys inactive', WALLET, PATH.HOME],
  [PATH.TYPE, 'apply disabled, nothing to claim', CSM_OP, PATH.HOME],
  [
    PATH.TYPE,
    'apply disabled, can claim ICS',
    { ...CSM_OWNER, CAN_CLAIM_ICS: true },
    PATH.TYPE_ICS_CLAIM,
  ],
  [
    PATH.TYPE,
    'apply disabled, can claim IDVTC',
    { ...CSM_OWNER, CAN_CLAIM_IDVTC: true },
    PATH.TYPE_IDVTC_CLAIM,
  ],
  [
    PATH.TYPE,
    'apply enabled out of family scope',
    { ICS_APPLY_ENABLED: true },
    PATH.HOME,
  ],
  [PATH.TYPE_0X02, 'out of family scope', CM_OP, PATH.HOME],
  [PATH.TYPE_ICS_SYSTEM, 'out of family scope', CM_OP, PATH.HOME],
  [PATH.TYPE_IDVTC_DESCRIPTION, 'out of family scope', CM_OP, PATH.HOME],
  [
    PATH.TYPE_ICS_APPLY,
    'apply disabled',
    { IS_CSM_FAMILY_SCOPE: true },
    PATH.HOME,
  ],
  [
    PATH.TYPE_ICS_APPLY,
    'apply enabled out of family scope',
    { ICS_APPLY_ENABLED: true },
    PATH.HOME,
  ],
  [
    PATH.TYPE_IDVTC_APPLY,
    'apply disabled',
    { IS_CSM_FAMILY_SCOPE: true },
    PATH.HOME,
  ],
  [
    PATH.TYPE_IDVTC_APPLY,
    'apply enabled out of family scope',
    { ICS_APPLY_ENABLED: true },
    PATH.HOME,
  ],
  [PATH.TYPE_ICS_CLAIM, 'cannot claim, apply disabled', CSM_OWNER, PATH.HOME],
  [
    PATH.TYPE_ICS_CLAIM,
    'cannot claim, apply enabled',
    { ...CSM_OWNER, ICS_APPLY_ENABLED: true },
    PATH.TYPE_ICS_SYSTEM,
  ],
  [
    PATH.TYPE_ICS_CLAIM,
    'CM operator',
    { ...CM_OP, CAN_CLAIM_ICS: true },
    PATH.HOME,
  ],
  [
    PATH.TYPE_ICS_CLAIM,
    'CSM without operator',
    { ...CSM, CAN_CLAIM_ICS: true },
    PATH.HOME,
  ],
  [PATH.TYPE_IDVTC_CLAIM, 'cannot claim, apply disabled', CSM_OWNER, PATH.HOME],
  [
    PATH.TYPE_IDVTC_CLAIM,
    'cannot claim, apply enabled',
    { ...CSM_OWNER, ICS_APPLY_ENABLED: true },
    PATH.TYPE_IDVTC_DESCRIPTION,
  ],
  [
    PATH.TYPE_IDVTC_CLAIM,
    'CM operator',
    { ...CM_OP, CAN_CLAIM_IDVTC: true },
    PATH.HOME,
  ],
  [
    PATH.TYPE_IDVTC_CLAIM,
    'CSM without operator',
    { ...CSM, CAN_CLAIM_IDVTC: true },
    PATH.HOME,
  ],
];

const label = ([path, who, , to]: Case) => `${path} for ${who} -> ${to}`;

describe('route access per path', () => {
  const paths = Object.keys(ROUTES) as PATH[];

  it('leaves HOME open', () => {
    expect(ROUTES[PATH.HOME]).toBeUndefined();
  });

  it.each(ALLOWED.map((row) => [label(row), row] as const))(
    'allows %s',
    (_, [path, , flags, to]) => {
      expect(landing(path, flags)).toBe(to);
    },
  );

  it.each(DENIED.map((row) => [label(row), row] as const))(
    'denies %s',
    (_, [path, , flags, to]) => {
      expect(landing(path, flags)).toBe(to);
      expect(to).not.toBe(path);
    },
  );

  it('covers every guarded path with an allowed and a denied case', () => {
    expect(paths.filter((p) => !ALLOWED.some(([a]) => a === p))).toEqual([]);
    expect(paths.filter((p) => !DENIED.some(([d]) => d === p))).toEqual([]);
  });

  it('allowed cases rest on the requested page unless it redirects by design', () => {
    const redirecting: PATH[] = [PATH.DELAYED_PENALTY];
    for (const [path, , flags, to] of ALLOWED) {
      if (!redirecting.includes(path)) expect(to).toBe(path);
      expect(landing(to, flags)).toBe(to);
    }
  });
});

describe('latched once-paths', () => {
  const connected = { IS_CONNECTED_WALLET: true };
  const createPaths = [
    PATH.CREATE_0x01,
    PATH.CREATE_ICS,
    PATH.CREATE_IDVTC,
    PATH.CREATE_0x02,
    PATH.CREATE_CM,
  ];
  const claimPaths = [PATH.TYPE_ICS_CLAIM, PATH.TYPE_IDVTC_CLAIM];

  it.each(createPaths)(
    '%s keeps a latched wallet whose eligibility flipped',
    (path) => {
      const state = makeFlags(connected);
      expect(evalRoute(path, state, true)).toEqual({ status: 'ok' });
      expect(evalRoute(path, state, false)).toEqual({
        status: 'redirect',
        to: PATH.CREATE,
      });
    },
  );

  it.each(createPaths)(
    '%s still redirects a latched disconnected wallet',
    (path) => {
      expect(evalRoute(path, makeFlags(), true)).toEqual({
        status: 'redirect',
        to: PATH.HOME,
      });
    },
  );

  it.each(claimPaths)(
    '%s keeps a latched owner whose claim flipped',
    (path) => {
      const state = makeFlags(CSM_OWNER);
      expect(evalRoute(path, state, true)).toEqual({ status: 'ok' });
      expect(evalRoute(path, state, false)).toEqual({
        status: 'redirect',
        to: PATH.HOME,
      });
    },
  );

  it.each(claimPaths)('%s still redirects a latched CM operator', (path) => {
    expect(evalRoute(path, makeFlags(CM_OP), true)).toEqual({
      status: 'redirect',
      to: PATH.HOME,
    });
  });

  it.each(claimPaths)(
    '%s still redirects a latched wallet without operator',
    (path) => {
      expect(evalRoute(path, makeFlags(CSM), true)).toEqual({
        status: 'redirect',
        to: PATH.HOME,
      });
    },
  );

  it('has exactly these once-paths', () => {
    const once = (Object.keys(ROUTES) as PATH[]).filter((p) =>
      ROUTES[p]?.some((step) => step.once),
    );
    expect(once.sort()).toEqual([...createPaths, ...claimPaths].sort());
  });
});
