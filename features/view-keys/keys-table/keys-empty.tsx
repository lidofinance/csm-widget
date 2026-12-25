import { Card, EmptyState, IconKeyRound } from '@lidofinance/lido-app-ui';
import { useViewedOperator } from 'modules/web3';
import { FC } from 'react';
import s from './keys-empty.module.css';

export const KeysEmpty: FC = () => {
  const isPublicPage = useViewedOperator() !== null;

  return (
    <Card align="stretch" dataTestId={{ root: 'viewKeysBlock' }}>
      <EmptyState
        illustration={<IconKeyRound className={s.icon} />}
        title="No keys at the moment"
        description={
          isPublicPage
            ? 'This operator has no keys'
            : 'Once you add keys, they’ll appear here'
        }
      />
    </Card>
  );
};
