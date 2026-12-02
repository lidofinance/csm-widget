import { QueryClientProvider } from '@tanstack/react-query';
import { KEY_PROTOCOL_OVERVIEW } from 'features/protocol-overview';
import { FC, PropsWithChildren, useMemo } from 'react';
import { createMockQueryClient } from '../shared/create-mock-query-client';
import { VARIANTS, type ProtocolOverviewVariant } from './variants';

export const MockProtocolOverviewProvider: FC<
  PropsWithChildren<{ variant: ProtocolOverviewVariant }>
> = ({ variant, children }) => {
  const queryClient = useMemo(() => {
    const client = createMockQueryClient();
    const data = VARIANTS[variant];

    if (data) {
      client.setQueryData(KEY_PROTOCOL_OVERVIEW, data);
    } else {
      // The overview hooks don't set `enabled`, so the default keeps them pending
      client.setQueryDefaults(KEY_PROTOCOL_OVERVIEW, { enabled: false });
    }

    return client;
  }, [variant]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
