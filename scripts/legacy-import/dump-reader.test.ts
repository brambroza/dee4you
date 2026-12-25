import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadTables, parseInsert, splitStatements } from './dump-reader.js';

describe('splitStatements', () => {
  it('drops comments and splits on a line ending with a semicolon', () => {
    const text = "-- comment\n\n/*!40101 SET X */;\nCREATE TABLE `a` (\n  `id` int\n);\nINSERT INTO `a` (`id`) VALUES\n(1),\n(2);\n";
    const statements = splitStatements(text);
    expect(statements).toHaveLength(2);
    expect(statements[1]).toContain('(2);');
  });

  it('does not end a statement inside a quoted string', () => {
    const text = "INSERT INTO `a` (`t`) VALUES\n('x;\ny'),\n('it''s;');\n";
    expect(splitStatements(text)).toHaveLength(1);
  });

  it('handles an escaped quote before a line end', () => {
    const text = "INSERT INTO `a` (`t`) VALUES\n('a\\';\nb');\n";
    expect(splitStatements(text)).toHaveLength(1);
  });
});

describe('parseInsert', () => {
  it('parses numbers, NULL, strings and escapes', () => {
    const parsed = parseInsert(
      "INSERT INTO `t` (`id`, `name`, `note`, `n`) VALUES\n(1, 'สวัสดี', NULL, -2.5),\n(2, 'it''s, (ok)', 'a\\nb\\'c\\\\', 0);",
    );
    expect(parsed?.table).toBe('t');
    expect(parsed?.rows).toEqual([
      { id: '1', name: 'สวัสดี', note: null, n: '-2.5' },
      { id: '2', name: "it's, (ok)", note: "a\nb'c\\", n: '0' },
    ]);
  });

  it('keeps empty strings and the text NULL when quoted', () => {
    const parsed = parseInsert("INSERT INTO `t` (`a`, `b`) VALUES ('', 'NULL');");
    expect(parsed?.rows).toEqual([{ a: '', b: 'NULL' }]);
  });

  it('returns null for other statements', () => {
    expect(parseInsert('CREATE TABLE `t` (`id` int);')).toBeNull();
  });

  it('throws when a row has the wrong number of values', () => {
    expect(() => parseInsert('INSERT INTO `t` (`a`, `b`) VALUES (1);')).toThrow(/expected 2/);
  });
});

describe('loadTables', () => {
  it('reads wanted tables across files and ignores others', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dump-'));
    writeFileSync(join(dir, 'a.sql'), "INSERT INTO `p_users` (`id`) VALUES\r\n(1);\r\nINSERT INTO `p_other` (`id`) VALUES (9);\r\n");
    writeFileSync(join(dir, 'b.sql'), 'INSERT INTO `p_users` (`id`) VALUES (2);\n');
    writeFileSync(join(dir, 'note.txt'), 'ignored');
    const tables = loadTables(dir, 'p_', ['users', 'empty']);
    expect(tables.users).toEqual([{ id: '1' }, { id: '2' }]);
    expect(tables.empty).toEqual([]);
  });

  it('throws when the directory has no dump file', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dump-'));
    expect(() => loadTables(dir, 'p_', ['users'])).toThrow(/No .sql files/);
  });
});
