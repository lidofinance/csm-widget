import { Button, Card, EmptyState } from '@lidofinance/lido-app-ui';
import { FC } from 'react';

export const KeysError: FC<{ onRetry: () => void }> = ({ onRetry }) => (
  <Card align="stretch" dataTestId={{ root: 'viewKeysBlock' }}>
    <div role="alert">
      <EmptyState
        title="Data is temporarily unavailable"
        description="The keys could not be loaded"
        action={
          <Button variant="outline" size="small" onClick={onRetry}>
            Retry
          </Button>
        }
      />
    </div>
  </Card>
);
