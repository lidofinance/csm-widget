import { formatInt } from './format';

const START_MS = 160;
const STAGGER_MS = 150;
const DURATION_MS = 1100;
const SHORT_DURATION_MS = 490;

const NUMBER_RE = /^(\D*?)(\d[\d,]*)(?:\.(\d+))?(.*)$/s;

const parse = (text: string) => {
  const match = NUMBER_RE.exec(text);
  if (!match) return null;
  const [, prefix, int, fraction = '', suffix] = match;
  return {
    prefix,
    suffix,
    decimals: fraction.length,
    number: Number(`${int.replace(/,/g, '')}.${fraction || '0'}`),
    grouped: int.includes(','),
  };
};

const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);

type Parsed = NonNullable<ReturnType<typeof parse>>;

const timingFor = (parsed: Parsed | null, order: number) => {
  const short = !!parsed && parsed.number < 4 && !parsed.decimals;
  return {
    start: START_MS + order * STAGGER_MS,
    duration: short ? SHORT_DURATION_MS : DURATION_MS,
  };
};

const render = (text: string, parsed: Parsed | null, progress: number) => {
  if (progress >= 1 || !parsed) return text;

  const { prefix, suffix, decimals, number, grouped } = parsed;
  const current = number * easeOutCubic(Math.max(0, progress));
  const body = decimals
    ? current.toFixed(decimals)
    : String(Math.floor(current));
  const [int, fraction] = body.split('.');
  const shownInt = grouped ? formatInt(Number(int)) : int;

  const tail = fraction ? '.' + fraction : '';

  return prefix + shownInt + tail + suffix;
};

export const countUpTiming = (text: string, order: number) =>
  timingFor(parse(text), order);

export const countUp = (text: string, progress: number): string =>
  render(text, parse(text), progress);

/** Parses once; per-frame calls only interpolate. */
export const createCountUp = (text: string, order: number) => {
  const parsed = parse(text);
  return {
    ...timingFor(parsed, order),
    at: (progress: number) => render(text, parsed, progress),
  };
};
