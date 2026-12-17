import {
  Button,
  Description,
  H3,
  IconInfo,
  Stack,
  Tooltip,
} from '@lidofinance/lido-app-ui';
import { OPERATOR_TYPE_METADATA } from 'consts';
import { FC } from 'react';
import { useOperatorTypeCurve } from 'shared/hooks';
import { TypeBadgeButton } from 'shared/node-operator/operator-type';
import { trackMatomoEvent } from 'utils';
import { Parameters } from './parameters';
import { getTypeTagline } from './type-taglines';
import { VisibleType } from './prepend-blocked-0x01';
import s from './type-card.module.css';

export const TypeCard: FC<{ type: VisibleType }> = ({ type }) => {
  const metadata = OPERATOR_TYPE_METADATA[type.type];
  const curve = useOperatorTypeCurve(type.type);

  return (
    <Stack
      grow
      gap={16}
      justify="between"
      data-testid={`operatorTypeCard-${metadata.short.toLowerCase()}`}
    >
      <Stack gap={16}>
        <div>
          <TypeBadgeButton
            displayType={type.type}
            curve={curve}
            data-testid="operatorTypeCardBadge"
          />
        </div>
        <Stack gap={8}>
          <H3 as="h2">{metadata.short}</H3>
          <div className={s.tagline}>
            <Description as="p">{getTypeTagline(type.type)}</Description>
          </div>
        </Stack>
        {curve && <Parameters type={type.type} />}
      </Stack>
      {type.disabledReason ? (
        <Tooltip content={type.disabledReason} position="bottom" width={320}>
          <span>
            <Button
              fullWidth
              className={s.button}
              disabled
              iconRight={<IconInfo />}
            >
              {type.label}
            </Button>
          </span>
        </Tooltip>
      ) : (
        <Button
          fullWidth
          className={s.button}
          href={type.href}
          variant={type.primary ? 'primary' : 'outline'}
          onClick={() => trackMatomoEvent(type.matomoEvent)}
        >
          {type.label}
        </Button>
      )}
    </Stack>
  );
};
