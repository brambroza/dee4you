/**
 * Writes rows as PostgreSQL INSERT statements.
 */

/** Value that can be written as a SQL literal. */
export type SqlValue = string | number | boolean | null;

/** One row for a target table: column name to value. */
export type TargetRow = Record<string, SqlValue>;

/**
 * Format a value as a PostgreSQL literal. Strings are single-quoted with
 * quotes doubled; NUL characters are removed because Postgres rejects them.
 * @param value value to format
 * @returns SQL literal text
 */
export function sqlLiteral(value: SqlValue): string {
  if (value === null) return 'NULL';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error(`Cannot write non-finite number: ${value}`);
    return String(value);
  }
  return `'${value.replace(/\0/g, '').replace(/'/g, "''")}'`;
}

/**
 * Build batched INSERT statements for one table.
 * @param table target table name inside schema public (letters, digits, underscore)
 * @param rows rows to insert; all rows must have the same columns
 * @param batchSize rows per INSERT statement
 * @returns SQL text, empty when there are no rows
 */
export function buildInserts(table: string, rows: readonly TargetRow[], batchSize = 500): string {
  if (!/^[a-z_][a-z0-9_]*$/.test(table)) throw new Error(`Invalid table name: ${table}`);
  if (!Number.isInteger(batchSize) || batchSize < 1) throw new Error(`Invalid batch size: ${batchSize}`);
  const first = rows[0];
  if (!first) return '';
  const cols = Object.keys(first);
  for (const col of cols) {
    if (!/^[a-z_][a-z0-9_]*$/.test(col)) throw new Error(`Invalid column name: ${col}`);
  }
  const parts: string[] = [];
  for (let start = 0; start < rows.length; start += batchSize) {
    const batch = rows.slice(start, start + batchSize);
    const tuples = batch.map((row) => {
      const keys = Object.keys(row);
      if (keys.length !== cols.length || keys.some((k, i) => k !== cols[i])) {
        throw new Error(`Row columns differ in table ${table}`);
      }
      return `(${cols.map((col) => sqlLiteral(row[col] as SqlValue)).join(', ')})`;
    });
    parts.push(`insert into public.${table} (${cols.join(', ')}) values\n${tuples.join(',\n')};\n`);
  }
  return parts.join('\n');
}

/**
 * Build a statement that moves an identity sequence past the highest id.
 * @param table target table name with an identity column "id"
 * @returns SQL text
 */
export function buildSequenceReset(table: string): string {
  if (!/^[a-z_][a-z0-9_]*$/.test(table)) throw new Error(`Invalid table name: ${table}`);
  return (
    `select setval(pg_get_serial_sequence('public.${table}', 'id'), ` +
    `coalesce((select max(id) from public.${table}), 0) + 1, false);\n`
  );
}
