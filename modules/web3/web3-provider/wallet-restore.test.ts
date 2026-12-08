import { LS_KEY_RECONNECT_WALLET_ID, LS_KEY_TERMS_ACCEPTANCE } from 'reef-knot';
import type { Config } from 'wagmi';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasSavedWallet } from './wallet-restore';

const config = { storage: { key: 'wagmi' } } as Pick<Config, 'storage'>;

const stubStorage = (items: Record<string, unknown>) => {
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) =>
        key in items ? JSON.stringify(items[key]) : null,
    },
  });
};

const saved = {
  [LS_KEY_TERMS_ACCEPTANCE]: true,
  'wagmi.recentConnectorId': 'walletConnect',
  [`wagmi.${LS_KEY_RECONNECT_WALLET_ID}`]: 'metamask',
};

describe('hasSavedWallet', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is true when wallet and terms are saved', () => {
    stubStorage(saved);
    expect(hasSavedWallet(config)).toBe(true);
  });

  it.each<[string, Record<string, unknown>]>([
    ['nothing is saved', {}],
    [
      'wallet id is empty',
      { ...saved, [`wagmi.${LS_KEY_RECONNECT_WALLET_ID}`]: '' },
    ],
    ['terms are not accepted', { ...saved, [LS_KEY_TERMS_ACCEPTANCE]: false }],
  ])('is false when %s', (_name, items) => {
    stubStorage(items);
    expect(hasSavedWallet(config)).toBe(false);
  });

  it('is false when window is missing', () => {
    vi.stubGlobal('window', undefined);
    expect(hasSavedWallet(config)).toBe(false);
  });

  it('is false on invalid JSON', () => {
    vi.stubGlobal('window', {
      localStorage: { getItem: () => '{bad' },
    });
    expect(hasSavedWallet(config)).toBe(false);
  });
});
