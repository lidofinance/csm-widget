import { createContext, FC, PropsWithChildren, useContext } from 'react';
import invariant from 'tiny-invariant';
import type { OperatorsSource } from './types';

const OperatorsSourceContext = createContext<OperatorsSource | null>(null);

/**
 * Where the page reads operators from: the production page passes the API
 * source (`api/superapp-source.ts`), the test stand a mock.
 */
export const OperatorsSourceProvider: FC<
  PropsWithChildren<{ source: OperatorsSource }>
> = ({ source, children }) => (
  <OperatorsSourceContext.Provider value={source}>
    {children}
  </OperatorsSourceContext.Provider>
);

export const useOperatorsSource = (): OperatorsSource => {
  const source = useContext(OperatorsSourceContext);
  invariant(
    source,
    'useOperatorsSource is used outside OperatorsSourceProvider',
  );
  return source;
};
