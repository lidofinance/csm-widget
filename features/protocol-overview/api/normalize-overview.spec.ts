import type { OverviewModuleKey, ProtocolOverview } from '../types';
import { normalizeOverview } from './normalize-overview';
import { PROTOCOL_OVERVIEW_STUB } from './stub';

const UNKNOWN = 'curated-v3' as OverviewModuleKey;

describe('normalizeOverview', () => {
  it('keeps known modules untouched', () => {
    expect(normalizeOverview(PROTOCOL_OVERVIEW_STUB)).toEqual(
      PROTOCOL_OVERVIEW_STUB,
    );
  });

  it('drops rows and references to unknown modules', () => {
    const data: ProtocolOverview = {
      ...PROTOCOL_OVERVIEW_STUB,
      general: {
        ...PROTOCOL_OVERVIEW_STUB.general,
        lastDeposit: { timestamp: 1, module: UNKNOWN },
      },
      stake: {
        ...PROTOCOL_OVERVIEW_STUB.stake,
        modules: [
          ...PROTOCOL_OVERVIEW_STUB.stake.modules,
          { module: UNKNOWN, stake: 1 },
        ],
        nextDepositModule: UNKNOWN,
      },
      modules: [
        ...PROTOCOL_OVERVIEW_STUB.modules,
        { ...PROTOCOL_OVERVIEW_STUB.modules[0], module: UNKNOWN },
      ],
    };

    const result = normalizeOverview(data);

    expect(result.general.lastDeposit).toBeNull();
    expect(result.stake.nextDepositModule).toBeNull();
    expect(result.stake.modules).toEqual(PROTOCOL_OVERVIEW_STUB.stake.modules);
    expect(result.modules).toEqual(PROTOCOL_OVERVIEW_STUB.modules);
  });
});
