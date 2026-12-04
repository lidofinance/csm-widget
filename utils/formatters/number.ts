export const NO_VALUE = '—';

const integerFormat = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
  signDisplay: 'negative',
});

const decimalFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'negative',
});

const compactFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
  signDisplay: 'negative',
});

const signedIntegerFormat = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
});

const signedCompactFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const shareFormats = new Map<number, Intl.NumberFormat>();

const getShareFormat = (maxDigits: number) => {
  const digits = Math.max(1, maxDigits);
  let format = shareFormats.get(digits);
  if (!format) {
    format = new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: digits,
      signDisplay: 'negative',
    });
    shareFormats.set(digits, format);
  }
  return format;
};

const weightFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const ppFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
});

const giniFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
});

const guard =
  (format: (value: number) => string) =>
  (value: number): string =>
    Number.isFinite(value) ? format(value) : NO_VALUE;

/** 9087872 → "9,087,872" */
export const formatInteger = guard((value) => integerFormat.format(value));

/** 3455.6 → "3,455.6", 0 → "0.0" */
export const formatDecimal = guard((value) => decimalFormat.format(value));

const smallEtherFormat = new Intl.NumberFormat('en-US', {
  maximumSignificantDigits: 3,
});

/** ETH amount: 18.1036 → "18.1", 0.03677 → "0.0368", 0 → "0.0" */
export const formatEther = guard((value) =>
  value > 0 && value < 1
    ? smallEtherFormat.format(value)
    : decimalFormat.format(value),
);

/** 845000 → "845k" */
export const formatCompact = guard((value) =>
  compactFormat.format(value).toLowerCase(),
);

/** 52000 → "+52k", -20000 → "-20k", 0 → "0" */
export const formatSignedCompact = guard((value) =>
  signedCompactFormat.format(value).toLowerCase(),
);

/** 124 → "+124" */
export const formatSignedInteger = guard((value) =>
  signedIntegerFormat.format(value),
);

/** 0.404 → "40.4%", 0.2826 → "28.26%" with `maxDigits = 2`; keeps one fraction digit at least */
export const formatShare = (value: number, maxDigits = 1) =>
  Number.isFinite(value) ? getShareFormat(maxDigits).format(value) : NO_VALUE;

/** Share change 0.018 → "+1.80pp" */
export const formatPp = guard((value) => `${ppFormat.format(value * 100)}pp`);

/** ValMart weight, 102.91 */
export const formatWeight = guard((value) => weightFormat.format(value));

/** Gini coefficient 0..1 → "0.1234" */
export const formatGini = guard((value) => giniFormat.format(value));

/** Sign of a delta after rounding, so "+0" never shows as a gain */
export const getDeltaTone = (
  formatted: string,
): 'success' | 'error' | 'secondary' =>
  formatted.startsWith('+')
    ? 'success'
    : formatted.startsWith('-')
      ? 'error'
      : 'secondary';
