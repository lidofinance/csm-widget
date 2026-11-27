import { PATH } from 'consts/urls';
import { ShowFlags } from 'shared/hooks';
import { resolvePath } from './route-resolution';

const flags = (patch: Partial<ShowFlags>): ShowFlags =>
  ({
    CAN_CREATE: true,
    CAN_CREATE_0X01: false,
    CAN_CREATE_ICS: false,
    CAN_CREATE_IDVTC: false,
    CAN_CREATE_0X02: false,
    CAN_CREATE_CM: false,
    IS_CM: false,
    HAS_APPLY_OPTIONS: false,
    HAS_MANAGER_ROLE: false,
    HAS_REWARDS_ROLE: false,
    HAS_ANY_ROLE: false,
    ...patch,
  }) as ShowFlags;

describe('resolvePath(PATH.CREATE)', () => {
  it('sends an operator who cannot create to their keys', () => {
    expect(
      resolvePath(
        PATH.CREATE,
        flags({ CAN_CREATE: false, HAS_MANAGER_ROLE: true }),
      ),
    ).toBe(PATH.KEYS);
  });

  it.each([
    ['CAN_CREATE_0X01'],
    ['CAN_CREATE_ICS'],
    ['CAN_CREATE_IDVTC'],
    ['CAN_CREATE_0X02'],
  ] as const)('keeps /create when only %s is set', (flag) => {
    expect(resolvePath(PATH.CREATE, flags({ [flag]: true }))).toBe(PATH.CREATE);
  });

  it('keeps /create when several types are creatable', () => {
    expect(
      resolvePath(
        PATH.CREATE,
        flags({ CAN_CREATE_0X01: true, CAN_CREATE_0X02: true }),
      ),
    ).toBe(PATH.CREATE);
  });

  it('keeps /create when nothing is creatable and there is no role', () => {
    expect(resolvePath(PATH.CREATE, flags({ CAN_CREATE: false }))).toBe(
      PATH.CREATE,
    );
  });

  it('keeps /create when an apply card is present', () => {
    expect(
      resolvePath(
        PATH.CREATE,
        flags({ CAN_CREATE_0X01: true, HAS_APPLY_OPTIONS: true }),
      ),
    ).toBe(PATH.CREATE);
  });

  it('keeps /create for apply plus CM', () => {
    expect(
      resolvePath(
        PATH.CREATE,
        flags({ CAN_CREATE_CM: true, HAS_APPLY_OPTIONS: true }),
      ),
    ).toBe(PATH.CREATE);
  });

  it('sends a CM-only wallet to /create/cm', () => {
    expect(resolvePath(PATH.CREATE, flags({ CAN_CREATE_CM: true }))).toBe(
      PATH.CREATE_CM,
    );
  });

  it('keeps /create when CM and 0x01 are both creatable', () => {
    expect(
      resolvePath(
        PATH.CREATE,
        flags({ CAN_CREATE_CM: true, CAN_CREATE_0X01: true }),
      ),
    ).toBe(PATH.CREATE);
  });
});

describe('resolvePath — settings metadata', () => {
  it('metadata settings stay for CM operators only', () => {
    expect(resolvePath(PATH.SETTINGS_METADATA, flags({ IS_CM: true }))).toBe(
      PATH.SETTINGS_METADATA,
    );
    expect(resolvePath(PATH.SETTINGS_METADATA, flags({ IS_CM: false }))).toBe(
      PATH.SETTINGS,
    );
  });
});

describe('resolvePath — bond pages', () => {
  const claimer = flags({ HAS_ANY_ROLE: true });
  const operator = flags({ HAS_MANAGER_ROLE: true, HAS_ANY_ROLE: true });

  it('keeps a claimer-only wallet inside the claim page', () => {
    expect(resolvePath(PATH.BOND, claimer)).toBe(PATH.BOND_CLAIM);
    expect(resolvePath(PATH.BOND_CLAIM, claimer)).toBe(PATH.BOND_CLAIM);
    expect(resolvePath(PATH.BOND_ADD, claimer)).toBe(PATH.BOND_CLAIM);
    expect(resolvePath(PATH.BOND_UNLOCK, claimer)).toBe(PATH.BOND_CLAIM);
  });

  it('keeps a role holder on the hub', () => {
    expect(resolvePath(PATH.BOND, operator)).toBe(PATH.BOND);
    expect(
      resolvePath(
        PATH.BOND,
        flags({ HAS_REWARDS_ROLE: true, HAS_ANY_ROLE: true }),
      ),
    ).toBe(PATH.BOND);
  });

  it('leaves an operator on the requested bond page', () => {
    expect(resolvePath(PATH.BOND_ADD, operator)).toBe(PATH.BOND_ADD);
    expect(resolvePath(PATH.BOND_UNLOCK, operator)).toBe(PATH.BOND_UNLOCK);
  });

  it('sends a wallet with no role home', () => {
    expect(resolvePath(PATH.BOND, flags({}))).toBe(PATH.HOME);
    expect(resolvePath(PATH.BOND_CLAIM, flags({}))).toBe(PATH.HOME);
    expect(resolvePath(PATH.BOND_ADD, flags({}))).toBe(PATH.HOME);
  });
});

describe('resolvePath — type claim pages', () => {
  it('keeps an owner eligible to claim on the claim page', () => {
    expect(
      resolvePath(PATH.TYPE_ICS_CLAIM, flags({ CAN_CLAIM_ICS: true })),
    ).toBe(PATH.TYPE_ICS_CLAIM);
    expect(
      resolvePath(PATH.TYPE_IDVTC_CLAIM, flags({ CAN_CLAIM_IDVTC: true })),
    ).toBe(PATH.TYPE_IDVTC_CLAIM);
  });

  it('redirects a non-owner manager off the claim page even with a role', () => {
    expect(
      resolvePath(
        PATH.TYPE_ICS_CLAIM,
        flags({ HAS_MANAGER_ROLE: true, CAN_CLAIM_ICS: false }),
      ),
    ).not.toBe(PATH.TYPE_ICS_CLAIM);
    expect(
      resolvePath(
        PATH.TYPE_IDVTC_CLAIM,
        flags({ HAS_MANAGER_ROLE: true, CAN_CLAIM_IDVTC: false }),
      ),
    ).not.toBe(PATH.TYPE_IDVTC_CLAIM);
  });

  it('falls back to the type system page when apply is enabled', () => {
    expect(
      resolvePath(
        PATH.TYPE_ICS_CLAIM,
        flags({ CAN_CLAIM_ICS: false, ICS_APPLY_ENABLED: true }),
      ),
    ).toBe(PATH.TYPE_ICS_SYSTEM);
    expect(
      resolvePath(
        PATH.TYPE_IDVTC_CLAIM,
        flags({ CAN_CLAIM_IDVTC: false, ICS_APPLY_ENABLED: true }),
      ),
    ).toBe(PATH.TYPE_IDVTC_DESCRIPTION);
  });

  it('falls back to home when apply is disabled', () => {
    expect(
      resolvePath(
        PATH.TYPE_ICS_CLAIM,
        flags({ CAN_CLAIM_ICS: false, ICS_APPLY_ENABLED: false }),
      ),
    ).toBe(PATH.HOME);
    expect(
      resolvePath(
        PATH.TYPE_IDVTC_CLAIM,
        flags({ CAN_CLAIM_IDVTC: false, ICS_APPLY_ENABLED: false }),
      ),
    ).toBe(PATH.HOME);
  });
});

describe('resolvePath — settings hub', () => {
  it('keeps the hub for wallets with a manager or rewards role', () => {
    expect(resolvePath(PATH.SETTINGS, flags({ HAS_MANAGER_ROLE: true }))).toBe(
      PATH.SETTINGS,
    );
    expect(resolvePath(PATH.SETTINGS, flags({ HAS_REWARDS_ROLE: true }))).toBe(
      PATH.SETTINGS,
    );
  });

  it('sends claimer-only wallets and invitees to the inbox', () => {
    expect(resolvePath(PATH.SETTINGS, flags({ HAS_ANY_ROLE: true }))).toBe(
      PATH.SETTINGS_INBOX,
    );
    expect(resolvePath(PATH.SETTINGS, flags({}))).toBe(PATH.SETTINGS_INBOX);
  });
});

describe('resolvePath(PATH.KEYS)', () => {
  it('keeps the hub for a manager', () => {
    expect(resolvePath(PATH.KEYS, flags({ HAS_MANAGER_ROLE: true }))).toBe(
      PATH.KEYS,
    );
  });

  it('keeps the hub for a rewards-only wallet', () => {
    expect(resolvePath(PATH.KEYS, flags({ HAS_REWARDS_ROLE: true }))).toBe(
      PATH.KEYS,
    );
  });

  it('keeps the hub for a manager with zero keys', () => {
    expect(
      resolvePath(
        PATH.KEYS,
        flags({ HAS_MANAGER_ROLE: true, HAS_KEYS: false }),
      ),
    ).toBe(PATH.KEYS);
  });

  it('sends a wallet without a role to create', () => {
    expect(resolvePath(PATH.KEYS, flags({}))).toBe(PATH.CREATE);
  });
});

describe('resolvePath(PATH.KEYS_DELETE)', () => {
  it('keeps delete for a manager', () => {
    expect(
      resolvePath(PATH.KEYS_DELETE, flags({ HAS_MANAGER_ROLE: true })),
    ).toBe(PATH.KEYS_DELETE);
  });

  it('keeps delete for a rewards-only wallet', () => {
    expect(
      resolvePath(PATH.KEYS_DELETE, flags({ HAS_REWARDS_ROLE: true })),
    ).toBe(PATH.KEYS_DELETE);
  });

  it('sends a wallet without a role to create', () => {
    expect(resolvePath(PATH.KEYS_DELETE, flags({}))).toBe(PATH.CREATE);
  });
});

describe('resolvePath(PATH.KEYS_SUBMIT)', () => {
  it('sends a non-manager to the hub', () => {
    expect(
      resolvePath(PATH.KEYS_SUBMIT, flags({ HAS_REWARDS_ROLE: true })),
    ).toBe(PATH.KEYS);
  });

  it('keeps submit for a manager', () => {
    expect(
      resolvePath(PATH.KEYS_SUBMIT, flags({ HAS_MANAGER_ROLE: true })),
    ).toBe(PATH.KEYS_SUBMIT);
  });
});
