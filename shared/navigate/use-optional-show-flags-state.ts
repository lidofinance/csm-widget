import { useContext } from 'react';
import { ShowFlagsContext } from 'shared/hooks';

/** Flags state, or null outside the provider (dummy pages, headers) where there is nothing to wait for */
export const useOptionalShowFlagsState = () => useContext(ShowFlagsContext);
