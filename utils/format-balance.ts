import { useMemo } from 'react';
import { formatEther } from 'viem';

export type FormatBalanceArgs = {
  maxDecimalDigits?: number;
  adaptiveDecimals?: boolean;
  maxTotalLength?: number;
  trimTrailingZeros?: boolean;
  /** "3,455.6" instead of "3455.6"; applied after trimming, so lengths count digits only */
  groupThousands?: boolean;
};

const groupInteger = (value: string) => {
  const [integer, decimal] = value.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decimal === undefined ? grouped : `${grouped}.${decimal}`;
};

export const formatBalance = (
  balance = 0n,
  {
    maxDecimalDigits = 4,
    maxTotalLength,
    adaptiveDecimals,
    trimTrailingZeros,
    groupThousands,
  }: FormatBalanceArgs = {},
) => {
  const actual = formatEther(balance);
  let trimmed = actual;
  let isTrimmed = false;

  const [integer, decimal = '0'] = actual.split('.');

  let trimmedDecimal = decimal.slice(0, maxDecimalDigits);
  if (adaptiveDecimals) {
    const nonZeroIdx = decimal.split('').findIndex((v) => v !== '0');
    const sliceAt = Math.max(maxDecimalDigits, nonZeroIdx + 1);
    trimmedDecimal = decimal.slice(0, sliceAt);
  }

  if (trimTrailingZeros) {
    trimmedDecimal = trimmedDecimal.replace(/0+$/, '');
  }

  if (maxTotalLength && integer.length >= maxTotalLength - 1) {
    trimmed = integer;
    if (decimal.length > 0 && decimal !== '0') {
      isTrimmed = true;
    }
    if (trimmed.length > maxTotalLength) {
      isTrimmed = true;
      trimmed = trimmed.slice(0, maxTotalLength - 3) + '...';
    }
  } else {
    trimmed = trimmedDecimal ? `${integer}.${trimmedDecimal}` : integer;
    if (trimmedDecimal.length < decimal.length) {
      isTrimmed = true;
    }
    if (maxTotalLength && trimmed.length > maxTotalLength) {
      isTrimmed = true;
      trimmed = trimmed.slice(0, maxTotalLength);
    }
  }

  if (groupThousands) {
    return {
      actual: groupInteger(actual),
      // A length-cut value ends in "..." and is not a number to group
      trimmed: trimmed.endsWith('...') ? trimmed : groupInteger(trimmed),
      isTrimmed,
    };
  }

  return {
    actual,
    trimmed,
    isTrimmed,
  };
};

export const useFormattedBalance: typeof formatBalance = (
  balance = 0n,
  {
    maxDecimalDigits = 4,
    maxTotalLength,
    adaptiveDecimals,
    trimTrailingZeros,
    groupThousands,
  } = {},
) => {
  return useMemo(
    () =>
      formatBalance(balance, {
        maxDecimalDigits,
        maxTotalLength,
        adaptiveDecimals,
        trimTrailingZeros,
        groupThousands,
      }),
    [
      adaptiveDecimals,
      balance,
      maxDecimalDigits,
      maxTotalLength,
      trimTrailingZeros,
      groupThousands,
    ],
  );
};
