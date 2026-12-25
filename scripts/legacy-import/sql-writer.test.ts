import { describe, expect, it } from 'vitest';
import { buildInserts, buildSequenceReset, sqlLiteral } from './sql-writer.js';

describe('sqlLiteral', () => {
  it('formats each type', () => {
    expect(sqlLiteral(null)).toBe('NULL');
    expect(sqlLiteral(true)).toBe('TRUE');
    expect(sqlLiteral(false)).toBe('FALSE');
    expect(sqlLiteral(12.5)).toBe('12.5');
    expect(sqlLiteral('โรงแรม')).toBe("'โรงแรม'");
  });

  it('escapes quotes so text cannot break out of the literal', () => {
    expect(sqlLiteral("x'); drop table hotels; --")).toBe("'x''); drop table hotels; --'");
    expect(sqlLiteral('back\\slash')).toBe("'back\\slash'");
    expect(sqlLiteral('a\0b')).toBe("'ab'");
  });

  it('rejects non-finite numbers', () => {
    expect(() => sqlLiteral(Number.NaN)).toThrow();
  });
});

describe('buildInserts', () => {
  it('writes batches', () => {
    const sql = buildInserts('hotels', [{ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: null }], 2);
    expect(sql).toBe(
      "insert into public.hotels (id, name) values\n(1, 'a'),\n(2, 'b');\n\ninsert into public.hotels (id, name) values\n(3, NULL);\n",
    );
  });

  it('returns empty text for no rows', () => {
    expect(buildInserts('hotels', [])).toBe('');
  });

  it('rejects unsafe names, bad batch size and uneven rows', () => {
    expect(() => buildInserts('hotels; drop', [{ id: 1 }])).toThrow(/Invalid table/);
    expect(() => buildInserts('hotels', [{ 'id"': 1 }])).toThrow(/Invalid column/);
    expect(() => buildInserts('hotels', [{ id: 1 }], 0)).toThrow(/Invalid batch/);
    expect(() => buildInserts('hotels', [{ id: 1 }, { name: 'x' }])).toThrow(/differ/);
  });
});

describe('buildSequenceReset', () => {
  it('writes a setval statement', () => {
    expect(buildSequenceReset('rooms')).toContain("pg_get_serial_sequence('public.rooms', 'id')");
    expect(() => buildSequenceReset('x y')).toThrow();
  });
});
