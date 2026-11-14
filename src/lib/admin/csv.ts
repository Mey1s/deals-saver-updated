/**
 * CSV writer. Cells beginning with = + - @ (or tab / CR) are prefixed with a
 * quote so spreadsheet apps do not run them as formulas (CSV injection).
 */
function cell(value: unknown): string {
  let text = value == null ? '' : value instanceof Date ? value.toISOString() : Array.isArray(value) ? value.join(' ') : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  return [headers, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
}
