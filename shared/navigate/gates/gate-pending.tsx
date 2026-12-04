import { PATH } from 'consts/urls';
import { createContext, useContext } from 'react';

// Protocol pages read only the node operators API — no contracts, no
// operator — so they render under the gate in their loading state instead of
// the splash screen. Their queries wait for the gate (`enabled: !pending`).
const GatePendingContext = createContext(false);

export const GatePendingProvider = GatePendingContext.Provider;

/** True while GateSupported is still checking; the page shows its skeletons */
export const useIsGatePending = () => useContext(GatePendingContext);

/** /overview and /overview/<module> */
export const isProtocolPagePath = (pathname: string) =>
  pathname === PATH.OVERVIEW || pathname.startsWith(`${PATH.OVERVIEW}/`);
