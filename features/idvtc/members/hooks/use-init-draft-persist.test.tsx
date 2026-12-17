import { renderToStaticMarkup } from 'react-dom/server';
import { fromStoredDraft } from '../utils/init-draft';
import { MEMBERS_COUNT } from '../utils/rotation';
import { useInitDraftPersist } from './use-init-draft-persist';

vi.mock('modules/surveys-sdk', () => ({ useOperatorKey: vi.fn() }));
vi.mock('modules/web3', () => ({ useDappStatus: vi.fn() }));

const KEY = 'idvtc-members-init-op-0xabc';
const DRAFT = Array.from({ length: MEMBERS_COUNT }, (_, i) => ({
  newAddress: `0x${i}`,
  signature: `sig${i}`,
}));

const store = new Map<string, string>();

const mountHook = () => {
  let result!: ReturnType<typeof useInitDraftPersist>;
  const Probe = () => {
    result = useInitDraftPersist(KEY);
    return null;
  };
  renderToStaticMarkup(<Probe />);
  return result;
};

describe('useInitDraftPersist', () => {
  beforeEach(() => {
    store.clear();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
      dispatchEvent: () => true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('restores the seeded draft and leaves storage intact', () => {
    store.set(KEY, JSON.stringify(DRAFT));

    const { stored } = mountHook();

    expect(fromStoredDraft(stored).map((s) => s.newAddress)).toEqual(
      DRAFT.map((d) => d.newAddress),
    );
    expect(JSON.parse(store.get(KEY) as string)).toEqual(DRAFT);
  });

  it('clear removes the draft and blocks later saves', () => {
    store.set(KEY, JSON.stringify(DRAFT));
    const { clear, save } = mountHook();

    clear();
    save(fromStoredDraft(DRAFT));

    expect(store.has(KEY)).toBe(false);
  });
});
