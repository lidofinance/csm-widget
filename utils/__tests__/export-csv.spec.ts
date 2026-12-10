import { escapeCsvField } from '../export-csv';

describe('escapeCsvField', () => {
  it.each([
    ['plain', 'plain'],
    ['a,b', '"a,b"'],
    ['say "hi"', '"say ""hi"""'],
    ['=HYPERLINK("x")', `"'=HYPERLINK(""x"")"`],
    ['+1+1', "'+1+1"],
    ['@SUM(A1)', "'@SUM(A1)"],
    ['-5', '-5'],
    ['-1.25', '-1.25'],
    ['-cmd', "'-cmd"],
  ])('%j → %j', (raw, escaped) => {
    expect(escapeCsvField(raw)).toBe(escaped);
  });
});
