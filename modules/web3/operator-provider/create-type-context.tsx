import { createContext, FC, PropsWithChildren, useContext } from 'react';
import type { OPERATOR_TYPE } from '@lidofinance/lido-csm-sdk';

const CreateTypeContext = createContext<OPERATOR_TYPE | undefined>(undefined);

/** Type being created on a /create/<type> page; `undefined` elsewhere. */
export const CreateTypeProvider: FC<
  PropsWithChildren<{ type: OPERATOR_TYPE }>
> = ({ type, children }) => (
  <CreateTypeContext.Provider value={type}>
    {children}
  </CreateTypeContext.Provider>
);

export const useCreateType = () => useContext(CreateTypeContext);
