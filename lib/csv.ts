/**
 * CSV output for reports opened in Excel. Pure functions.
 */

/**
 * Make one value safe for a CSV cell. Text that a spreadsheet would run as a
 * formula (starting with = + - @ tab or carriage return) gets a leading
 * apostrophe; quotes, commas and line breaks are quoted.
 * @param value cell value
 * @returns cell text
 */
export function csvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * Build a CSV file. Starts with a byte order mark so Excel reads Thai text
 * as UTF-8, and uses CRLF line ends.
 * @param header column titles
 * @param rows data rows
 * @returns file content
 */
export function toCsv(header: string[], rows: (string | number | null | undefined)[][]): string {
  const lines = [header, ...rows].map((row) => row.map(csvCell).join(','));
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

/**
 * Check a month typed as "YYYY-MM" and give its first day and the first day
 * of the next month.
 * @param value text from a month input
 * @returns ISO dates, or null when the text is not a month
 */
export function monthRange(value: string | null | undefined): { from: string; to: string } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const [year, month] = [Number(match[1]), Number(match[2])];
  if (year < 2000 || year > 2200 || month < 1 || month > 12) return null;
  const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, '0')}`;
  return { from: `${match[1]}-${match[2]}-01`, to: `${next}-01` };
}
