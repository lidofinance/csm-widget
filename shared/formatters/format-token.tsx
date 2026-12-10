import { TOKENS } from '@lidofinance/lido-csm-sdk';
import { Tooltip } from '@lidofinance/lido-app-ui';

import { DATA_UNAVAILABLE } from 'consts/text';
import { Component } from 'types';
import {
  FormatBalanceArgs,
  getTokenDisplayName,
  useFormattedBalance,
} from 'utils';

export type FormatTokenProps = FormatBalanceArgs & {
  symbol?: string;
  token?: TOKENS;
  amount?: bigint;
  approx?: boolean;
  fallback?: string;
};
export type FormatTokenComponent = Component<'span', FormatTokenProps>;

export const FormatToken: FormatTokenComponent = ({
  amount,
  token,
  symbol: _symbol,
  approx,
  maxDecimalDigits = 4,
  maxTotalLength = 15,
  fallback = DATA_UNAVAILABLE,
  adaptiveDecimals,
  trimTrailingZeros,
  groupThousands,
  ...rest
}) => {
  const { actual, trimmed } = useFormattedBalance(amount, {
    maxDecimalDigits,
    maxTotalLength,
    adaptiveDecimals,
    trimTrailingZeros,
    groupThousands,
  });

  if (amount === undefined) return <span {...rest}>{fallback}</span>;

  const symbol = _symbol ?? (token ? getTokenDisplayName(token) : '');

  // we show prefix for non zero amount and if we need to show Tooltip Amount
  // overridden by explicitly set approx
  const prefix = amount && approx ? '≈ ' : '';

  const body = (
    <span {...rest} data-testid="tokenAmount">
      {prefix}
      {trimmed}&nbsp;{symbol}
    </span>
  );

  return (
    <Tooltip
      position="top-right"
      content={
        <span>
          {actual}&nbsp;{symbol}
        </span>
      }
    >
      {body}
    </Tooltip>
  );
};
