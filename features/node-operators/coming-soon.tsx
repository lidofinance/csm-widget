import { Button, Card, EmptyState } from '@lidofinance/lido-app-ui';
import { PATH } from 'consts/urls';
import { FC } from 'react';

// Stand-in for protocol pages whose design is not built yet
export const ComingSoon: FC<{ description: string }> = ({ description }) => (
  <Card align="stretch" data-testid="comingSoon">
    <EmptyState
      title="Coming soon"
      description={description}
      action={
        <Button href={PATH.OVERVIEW} variant="outline" size="small">
          Back to overview
        </Button>
      }
    />
  </Card>
);
