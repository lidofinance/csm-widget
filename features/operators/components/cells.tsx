import { Typography } from '@lidofinance/lido-app-ui';
import { getNodeOperatorPath } from 'consts/urls';
import { OVERVIEW_MODULES } from 'features/protocol-overview/consts';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { FC } from 'react';
import { EmptyValue } from 'shared/components/empty-value';
import { AppLink } from 'shared/navigate';
import { OperatorTypeTag } from 'shared/node-operator/operator-type-tag';
import { pluralKeys } from 'utils';
import { trimAddress } from 'utils/trim-address';
import { formatInteger } from 'utils/formatters';
import cn from 'classnames';
import s from '../operators.module.css';
import type { KeysAmount, OperatorRow } from '../types';

/** Round placeholder with the first letter; operator logos come later (Q3) */
export const OperatorAvatar: FC<{ name: string }> = ({ name }) => (
  <span className={s.avatar} aria-hidden>
    {name.trim().charAt(0) || '?'}
  </span>
);

export const OperatorCell: FC<{ row: OperatorRow }> = ({ row }) => {
  // An operator may have no name yet; the link still needs one
  const name = row.name.trim() || `Operator #${row.operatorIndex}`;
  return (
    <span className={s.operator}>
      <OperatorAvatar name={name} />
      <span className={s.operatorText}>
        <AppLink
          className={s.operatorName}
          href={getNodeOperatorPath(row.moduleId, row.operatorIndex)}
        >
          {name}
        </AppLink>
        <Typography as="span" variant="description" color="tertiary">
          {trimAddress(row.rewardAddress, 6)}
        </Typography>
      </span>
    </span>
  );
};

export const ModuleCell: FC<{ module: OverviewModuleKey }> = ({ module }) => {
  const meta = OVERVIEW_MODULES[module];
  return (
    <span className={s.module}>
      <img className={s.moduleIcon} src={meta.illustration.src} alt="" />
      {meta.shortName}
    </span>
  );
};

export const TypeCell: FC<{ row: OperatorRow }> = ({ row }) => (
  <span className={s.tags}>
    {row.types.map((type) => (
      <OperatorTypeTag key={type} type={type} tooltip />
    ))}
  </span>
);

/** ETH over the number of keys */
export const AmountCell: FC<{ amount: KeysAmount }> = ({ amount }) => (
  <span className={s.amount}>
    <Typography as="span" variant="body" color="secondary">
      {formatInteger(amount.eth)}
    </Typography>
    <Typography as="span" variant="description" color="tertiary">
      {pluralKeys({ value: amount.keys, showValue: true })}
    </Typography>
  </span>
);

/** Strikes and issues: grey at 0, red above, a dash when not known */
export const CountCell: FC<{ value: number | null; emptyLabel: string }> = ({
  value,
  emptyLabel,
}) => (
  <span className={cn(s.count, value !== null && value > 0 && s.countAlert)}>
    {value === null ? (
      <EmptyValue reason="not-available-yet" label={emptyLabel} />
    ) : (
      formatInteger(value)
    )}
  </span>
);
