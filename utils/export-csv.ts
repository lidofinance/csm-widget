import { downloadBlob } from './download-blob';

const FORMULA_START = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;

/**
 * Escapes a CSV field value: a leading `'` keeps spreadsheet apps from running
 * text that starts like a formula (user-set names), then quotes when needed
 */
export const escapeCsvField = (raw: string): string => {
  const value =
    FORMULA_START.test(raw) && !PLAIN_NUMBER.test(raw) ? `'${raw}` : raw;
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
};

/**
 * Converts an array of objects to CSV format and triggers download
 * @param data Array of data objects to export
 * @param headers Object mapping data keys to CSV column headers
 * @param filename Name of the file to download (without extension)
 */
export const exportToCsv = <T extends Record<string, unknown>>(
  data: T[],
  headers: Record<keyof T, string>,
  filename: string,
): void => {
  if (data.length === 0) {
    console.warn('Export CSV: No data to export');
    return;
  }

  const keys = Object.keys(headers) as (keyof T)[];
  const headerRow = keys.map((key) => escapeCsvField(headers[key])).join(',');

  const rows = data.map((row) =>
    keys
      .map((key) => {
        const value = row[key];
        const stringValue =
          value === null || value === undefined ? '' : String(value);
        return escapeCsvField(stringValue);
      })
      .join(','),
  );

  const csv = [headerRow, ...rows].join('\n');

  downloadBlob(
    `${filename}.csv`,
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
  );
};
