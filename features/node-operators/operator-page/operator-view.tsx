import {
  Button,
  Card,
  EmptyState,
  Grid,
  Skeleton,
  Stack,
} from '@lidofinance/lido-app-ui';
import { MODULE_NAME, NodeOperatorId } from '@lidofinance/lido-csm-sdk';
import { PATH } from 'consts/urls';
import { ViewedOperatorProvider } from 'modules/web3';
import { FC } from 'react';
import { OperatorOverview } from './operator-overview';
import { useOperatorLookup } from './use-operator-lookup';

const OperatorSkeleton: FC = () => (
  <Stack direction="column" gap={8} aria-busy="true">
    <Skeleton variant="block" style={{ height: 140 }} />
    <Grid columns={{ base: 2, mdDown: 1 }} gap={8}>
      <Skeleton variant="block" style={{ height: 172 }} />
      <Skeleton variant="block" style={{ height: 172 }} />
    </Grid>
    <Skeleton variant="block" style={{ height: 320 }} />
  </Stack>
);

type Props = { module: MODULE_NAME; nodeOperatorId: NodeOperatorId };

export const OperatorView: FC<Props> = ({ module, nodeOperatorId }) => {
  const lookup = useOperatorLookup(module, nodeOperatorId);

  if (lookup.status === 'loading') return <OperatorSkeleton />;

  if (lookup.status === 'found') {
    return (
      <ViewedOperatorProvider operator={lookup.operator}>
        <OperatorOverview operator={lookup.operator} />
      </ViewedOperatorProvider>
    );
  }

  return (
    <Card align="stretch">
      <div role="alert">
        {lookup.status === 'error' ? (
          <EmptyState
            title="Data is temporarily unavailable"
            description="The operator could not be loaded"
            action={
              <Button variant="outline" size="small" onClick={lookup.retry}>
                Retry
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="Operator not found"
            description={`There is no operator #${nodeOperatorId} in this module`}
            action={
              <Button href={PATH.NODE_OPERATORS} variant="outline" size="small">
                All operators
              </Button>
            }
          />
        )}
      </div>
    </Card>
  );
};
