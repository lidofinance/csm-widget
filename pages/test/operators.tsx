import { QueryClientProvider } from '@tanstack/react-query';
import { Operators, OperatorsSourceProvider } from 'features/operators';
import {
  OPERATORS_SOURCES,
  parseOperatorsVariant,
  type OperatorsVariant,
} from 'mock/operators/variants';
import { createMockQueryClient } from 'mock/shared/create-mock-query-client';
import { useRouter } from 'next/router';
import { FC, useState } from 'react';
import { Layout } from 'shared/layout';
import { getTestProps } from 'utilsApi';

const OperatorsStand: FC<{ variant: OperatorsVariant }> = ({ variant }) => {
  const [client] = useState(createMockQueryClient);
  return (
    <QueryClientProvider client={client}>
      <OperatorsSourceProvider source={OPERATORS_SOURCES[variant]}>
        <Operators />
      </OperatorsSourceProvider>
    </QueryClientProvider>
  );
};

// Operators on sample data until GET /v1/operators exists.
// ?variant=default | loading | empty | error
const OperatorsTestPage: FC = () => {
  const router = useRouter();
  if (!router.isReady) return null;
  const variant = parseOperatorsVariant(router.query.variant);

  return (
    <Layout dummy wide title="Operators stand">
      <OperatorsStand key={variant} variant={variant} />
    </Layout>
  );
};

export default OperatorsTestPage;

export const getStaticProps = getTestProps;
