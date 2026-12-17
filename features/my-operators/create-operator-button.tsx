import { Button, IconPlus } from '@lidofinance/lido-app-ui';
import { MATOMO_CLICK_EVENTS_TYPES, PATH } from 'consts';
import { FC } from 'react';
import { trackMatomoEvent } from 'utils';
import s from './create-operator-button.module.css';

export const CreateOperatorButton: FC = () => (
  <Button
    href={PATH.CREATE}
    variant="outline"
    size="big"
    fullWidth
    iconLeft={<IconPlus />}
    className={s.root}
    onClick={() =>
      trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.myOperatorsCreate)
    }
    dataTestId={{ root: 'createAnotherOperator' }}
  >
    Create new operator
  </Button>
);
