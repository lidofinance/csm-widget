import type { ProtocolOverview } from '../types';
import { normalizeOverview } from './normalize-overview';
import { PROTOCOL_OVERVIEW_STUB } from './stub';

// TODO: replace the stub with the overview API once it is designed (atlas research note
// 2026-11-25-protocol-overview-data-gaps). On-chain parts can move to lido-csm-sdk.
export const fetchProtocolOverview = async (): Promise<ProtocolOverview> =>
  normalizeOverview(structuredClone(PROTOCOL_OVERVIEW_STUB));
