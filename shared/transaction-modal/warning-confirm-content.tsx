import { Body, H3, IconWarning, Stack } from '@lidofinance/lido-app-ui';
import type { FC, ReactNode } from 'react';
import s from './warning-confirm-content.module.css';

type WarningConfirmContentProps = {
  title: ReactNode;
  description: ReactNode;
  actions: ReactNode;
};

export const WarningConfirmContent: FC<WarningConfirmContentProps> = ({
  title,
  description,
  actions,
}) => (
  <Stack direction="column" gap={32}>
    <Stack direction="column" gap={24} align="center">
      <IconWarning width={64} height={64} className={s.icon} />
      <Stack direction="column" gap={8} className={s.text}>
        <H3 as="h2">{title}</H3>
        <Body color="secondary">{description}</Body>
      </Stack>
    </Stack>
    {actions}
  </Stack>
);
