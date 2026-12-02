import { QueryClientProvider } from '@tanstack/react-query';
import { getModuleOverviewKey, getValMartKey } from 'features/module-overview';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { FC, PropsWithChildren, useMemo } from 'react';
import { createMockQueryClient } from '../shared/create-mock-query-client';
import {
  getModuleVariant,
  getValMartVariant,
  VALMART_PERIODS,
  type ModuleOverviewVariant,
} from './variants';

type Props = PropsWithChildren<{
  module: OverviewModuleKey;
  variant: ModuleOverviewVariant;
}>;

export const MockModuleOverviewProvider: FC<Props> = ({
  module,
  variant,
  children,
}) => {
  const queryClient = useMemo(() => {
    const client = createMockQueryClient();
    const data = getModuleVariant(module, variant);

    if (data) {
      client.setQueryData(getModuleOverviewKey(module), data);
    } else {
      // The module hooks don't set `enabled`, so the default keeps them pending
      client.setQueryDefaults(getModuleOverviewKey(module), { enabled: false });
    }

    VALMART_PERIODS.forEach((period) => {
      const ranking = getValMartVariant(period, variant);
      if (ranking) {
        client.setQueryData(getValMartKey(period), ranking);
      } else {
        client.setQueryDefaults(getValMartKey(period), { enabled: false });
      }
    });

    return client;
  }, [module, variant]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
