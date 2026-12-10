import { createContext, FC, PropsWithChildren, useContext } from 'react';
import invariant from 'tiny-invariant';
import type { OperatorsSource } from './types';

const OperatorsSourceContext = createContext<OperatorsSource | null>(null);

/**
 * The page has no data source of its own until `GET /v1/operators` exists:
 * the test stand passes a mock, the production page will pass the API client.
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
