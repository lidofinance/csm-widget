import { Description, Skeleton, Stack } from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import { ParameterRow } from './format';
import s from './styles.module.css';

type ParameterLineProps = {
  label: ReactNode;
  value: ReactNode;
  strong?: boolean;
  muted?: boolean;
};

export const ParameterLine: FC<ParameterLineProps> = ({
  label,
  value,
  strong,
  muted,
}) => (
  <Stack direction="row" justify="between" gap={8}>
    <Description
      as="span"
      color={strong ? 'default' : 'secondary'}
      weight={strong ? 'bold' : 'regular'}
    >
      {label}
    </Description>
    <Description
      as="span"
      className={s.lineValue}
      color={muted ? 'secondary' : 'default'}
      weight={muted ? 'regular' : 'bold'}
    >
      {value}
    </Description>
  </Stack>
);

type ParameterGroupProps = {
  title: string;
  rows?: ParameterRow[];
  minRows?: number;
  gap?: 2 | 4;
  'data-testid'?: string;
};

/** Pads `rows` with muted "—" lines up to `minRows`, so sibling cards line up. */
export const ParameterGroup: FC<ParameterGroupProps> = ({
  title,
  rows,
  minRows = 0,
  gap = 4,
  'data-testid': testId,
}) => (
  <Stack gap={gap} data-testid={testId}>
    <Description as="span" weight="bold">
      {title}:
    </Description>
    {rows ? (
      <>
        {rows.map(({ label, value }, index) => (
          <ParameterLine
            key={`${label}-${index}`}
            label={label}
            value={value}
          />
        ))}
        {Array.from({ length: minRows - rows.length }, (_, index) => (
          <ParameterLine
            key={`placeholder-${index}`}
            label="—"
            value="—"
            muted
          />
        ))}
      </>
    ) : (
      <Skeleton variant="text" lines={2} />
    )}
  </Stack>
);
