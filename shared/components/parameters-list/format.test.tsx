import { formatSecondsDuration } from './format';

describe('formatSecondsDuration', () => {
  it.each([
    [0, ''],
    [1, '1 second'],
    [60, '1 minute'],
    [3600, '1 hour'],
    [86400, '1 day'],
    [172800, '2 days'],
    [86400 * 30, '30 days'],
    [86400 * 31, '1 month'],
    [86400 * 45, '1 month 14 days'],
    [86400 * 365, '1 year'],
    [34560000, '1 year 1 month 4 days'],
    [63077000, '2 years 1 hour 23 minutes 20 seconds'],
    [43205, '12 hours 5 seconds'],
  ])('%s s -> %j', (seconds, expected) => {
    expect(formatSecondsDuration(seconds)).toBe(expected);
  });

  it('defaults to empty for no value', () => {
    expect(formatSecondsDuration()).toBe('');
  });
});
