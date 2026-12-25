/**
 * Reader for phpMyAdmin MySQL dump files.
 * Splits a dump into statements and parses INSERT statements into rows.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** One legacy row: column name to raw string value, or null for SQL NULL. */
export type LegacyRow = Record<string, string | null>;

/** Parsed INSERT statement. */
export interface ParsedInsert {
  table: string;
  rows: LegacyRow[];
}

const ESCAPES: Record<string, string> = { '0': '\0', n: '\n', r: '\r', t: '\t', Z: '\x1a', b: '\b' };

/**
 * Split dump text into SQL statements. A statement ends at a line that ends
 * with ";" while not inside a quoted string. Comment and blank lines between
 * statements are dropped.
 * @param text full dump text
 * @returns statements in file order
 */
export function splitStatements(text: string): string[] {
  const out: string[] = [];
  let buf: string[] = [];
  let inString = false;
  for (const line of text.split('\n')) {
    if (buf.length === 0 && (line.startsWith('--') || line.trim() === '' || line.startsWith('/*!'))) {
      continue;
    }
    buf.push(line);
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inString) {
        if (c === '\\') i++;
        else if (c === "'") {
          if (line[i + 1] === "'") i++;
          else inString = false;
        }
      } else if (c === "'") {
        inString = true;
      }
    }
    if (!inString && line.trimEnd().endsWith(';')) {
      out.push(buf.join('\n'));
      buf = [];
    }
  }
  return out;
}

/**
 * Parse "INSERT INTO `t` (`a`, `b`) VALUES (...), (...);" into rows.
 * @param stmt one SQL statement
 * @returns table name and rows, or null when the statement is not such an INSERT
 */
export function parseInsert(stmt: string): ParsedInsert | null {
  const head = /^INSERT INTO `([^`]+)` \(([^)]*)\) VALUES\s*/.exec(stmt);
  if (!head) return null;
  const table = head[1] as string;
  const cols = (head[2] as string).split(',').map((c) => c.trim().replace(/`/g, ''));
  const rows: LegacyRow[] = [];
  const n = stmt.length;
  let i = head[0].length;
  while (i < n) {
    while (i < n && stmt[i] !== '(') {
      if (stmt[i] === ';') return { table, rows };
      i++;
    }
    if (i >= n) break;
    i++;
    const values: (string | null)[] = [];
    let tok = '';
    let quoted = false;
    while (i < n) {
      const c = stmt[i] as string;
      if (c === "'") {
        quoted = true;
        tok = '';
        i++;
        while (i < n) {
          const d = stmt[i] as string;
          if (d === '\\') {
            const next = stmt[i + 1] ?? '';
            tok += ESCAPES[next] ?? next;
            i += 2;
          } else if (d === "'") {
            if (stmt[i + 1] === "'") {
              tok += "'";
              i += 2;
            } else {
              i++;
              break;
            }
          } else {
            tok += d;
            i++;
          }
        }
        continue;
      }
      if (c === ',' || c === ')') {
        if (quoted) values.push(tok);
        else {
          const raw = tok.trim();
          values.push(raw.toUpperCase() === 'NULL' ? null : raw);
        }
        tok = '';
        quoted = false;
        i++;
        if (c === ')') break;
        continue;
      }
      if (!quoted) tok += c;
      i++;
    }
    if (values.length !== cols.length) {
      throw new Error(`Row in ${table} has ${values.length} values, expected ${cols.length}`);
    }
    const row: LegacyRow = {};
    cols.forEach((col, k) => {
      row[col] = values[k] ?? null;
    });
    rows.push(row);
  }
  return { table, rows };
}

/**
 * Load the wanted tables from every ".sql" file of a directory.
 * @param dir directory holding the dump files
 * @param prefix table name prefix in the dump, for example "582z_"
 * @param names table names without the prefix
 * @returns rows per table name (without prefix); a table with no rows maps to []
 */
export function loadTables(dir: string, prefix: string, names: readonly string[]): Record<string, LegacyRow[]> {
  const wanted = new Map(names.map((name) => [prefix + name, name]));
  const out: Record<string, LegacyRow[]> = {};
  for (const name of names) out[name] = [];
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  if (files.length === 0) throw new Error(`No .sql files found in ${dir}`);
  for (const file of files) {
    const text = readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n');
    for (const stmt of splitStatements(text)) {
      if (!stmt.startsWith('INSERT INTO')) continue;
      const tableName = stmt.slice(13, stmt.indexOf('`', 13));
      const short = wanted.get(tableName);
      if (!short) continue;
      const parsed = parseInsert(stmt);
      if (parsed) (out[short] as LegacyRow[]).push(...parsed.rows);
    }
  }
  return out;
}
