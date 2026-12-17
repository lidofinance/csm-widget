import {
  Body,
  Card,
  Grid,
  H1,
  IconCheck,
  Stack,
} from '@lidofinance/lido-app-ui';
import { FC, ReactNode, useEffect } from 'react';
import s from './styles.module.css';

export type SuccessScreenProps = {
  title: ReactNode;
  description: ReactNode;
  /** Replaces the default green check badge, e.g. an operator-type illustration. */
  icon?: ReactNode;
  stats?: ReactNode;
  notice?: ReactNode;
  next?: ReactNode;
  actions: ReactNode;
  'data-testid'?: string;
};

export const SuccessScreen: FC<SuccessScreenProps> = ({
  title,
  description,
  icon,
  stats,
  notice,
  next,
  actions,
  'data-testid': dataTestId = 'successScreen',
}) => {
  // Replaces a long form; without this the viewport lands below the hero
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const actionsInHero = !stats && !next;
  const actionsBlock = actions && (
    <Stack
      direction="row"
      wrap
      align="center"
      rowGap={16}
      columnGap={40}
      className={actionsInHero ? s.heroActions : undefined}
      data-testid="successActions"
    >
      {actions}
    </Stack>
  );

  return (
    <Stack gap={8} data-testid={dataTestId}>
      <Card className={s.hero} align="stretch">
        <Stack gap={16} align="center">
          {icon != null ? (
            <span className={s.illustration} aria-hidden="true">
              {icon}
            </span>
          ) : (
            <span className={s.icon}>
              <IconCheck aria-hidden="true" />
            </span>
          )}
          <H1>{title}</H1>
          <Body as="div">{description}</Body>
          {actionsInHero && actionsBlock}
        </Stack>
      </Card>
      {notice}
      {stats && (
        <Card align="stretch">
          <Grid minItemWidth={200} gap={16} align="start">
            {stats}
          </Grid>
        </Card>
      )}
      {!actionsInHero && (next || actions) && (
        <Card align="stretch">
          <Stack gap={24} align="stretch">
            {next}
            {actionsBlock}
          </Stack>
        </Card>
      )}
    </Stack>
  );
};
