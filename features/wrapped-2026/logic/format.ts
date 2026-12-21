import { plural } from 'utils/plural';

const intFormat = new Intl.NumberFormat('en-US');
const ETH_UNIT = 10n ** 14n;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const formatInt = (value: number): string => intFormat.format(value);

export const formatCount = (
  value: number,
  variants: readonly [string, string],
): string => `${formatInt(value)} ${plural({ value, variants })}`;

export const formatEth = (wei: string): string => {
  const value = BigInt(wei);
  if (value === 0n) return '0';
  if (value < ETH_UNIT) return '<0.0001';
  const units = value / ETH_UNIT;
  const fraction = (units % 10000n).toString().padStart(4, '0');
  return `${intFormat.format(units / 10000n)}.${fraction}`;
};

export const formatBp = (bp: number): string =>
  `${(bp / 100).toFixed(bp % 100 === 0 ? 0 : 2)}%`;

export const formatRate = (pct: number): string => `${Math.round(pct)}%`;

export const formatMultiplier = (x: number): string => `${x}x`;

export const monthName = (month: number): string => MONTHS[month - 1] ?? '';
