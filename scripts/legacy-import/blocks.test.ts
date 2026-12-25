import { describe, expect, it } from 'vitest';
import { buildBlockSql, pickBlocks, sqlValue } from './blocks';

const range = (over: Record<string, string | null> = {}) => ({ id: '10', title: 'ปิดปรับปรุง', date_start: '2027-01-05', date_end: '2027-01-07', status: 'block', ...over });
const combo = (over: Record<string, string | null> = {}) => ({ id: '7', block_id: '10', combi_id: '424', block_no: '3', created: '2026-12-21 15:45:29', ...over });

describe('pickBlocks', () => {
  it('joins a block with its date range', () => {
    const { rows, report } = pickBlocks([range()], [combo()]);
    expect(rows).toEqual([{ id: 7, roomId: 424, dateFrom: '2027-01-05', dateTo: '2027-01-07', units: 3, note: 'ปิดปรับปรุง', createdAt: '2026-12-21 15:45:29+07' }]);
    expect(report).toEqual({ kept: 1, no_dates: 0, bad_dates: 0, no_units: 0, no_room: 0 });
  });

  it('drops rows it cannot use and counts why', () => {
    const { rows, report } = pickBlocks(
      [range(), range({ id: '11', date_end: '2027-01-01' }), range({ id: '12', date_start: '2027-02-30' }), range({ id: '13', status: 'open' }), range({ id: '14', date_end: null })],
      [
        combo({ id: '1', block_id: '99' }),
        combo({ id: '2', block_id: '13' }),
        combo({ id: '3', block_id: '11' }),
        combo({ id: '4', block_id: '12' }),
        combo({ id: '5', block_id: '14' }),
        combo({ id: '6', block_no: '0' }),
        combo({ id: '8', block_no: null }),
        combo({ id: '9', combi_id: null }),
        combo({ id: '20', block_no: '5000', created: null }),
      ],
    );
    expect(report).toEqual({ kept: 1, no_dates: 2, bad_dates: 3, no_units: 2, no_room: 1 });
    expect(rows).toEqual([{ id: 20, roomId: 424, dateFrom: '2027-01-05', dateTo: '2027-01-07', units: 1000, note: 'ปิดปรับปรุง', createdAt: null }]);
  });

  it('cleans the note', () => {
    expect(pickBlocks([range({ title: '  a \n b  ' })], [combo()]).rows[0]?.note).toBe('a b');
    expect(pickBlocks([range({ title: null })], [combo()]).rows[0]?.note).toBeNull();
    expect(pickBlocks([range({ title: 'null' })], [combo()]).rows[0]?.note).toBeNull();
  });
});

describe('buildBlockSql', () => {
  it('writes guarded inserts in one transaction', () => {
    const sql = buildBlockSql(pickBlocks([range({ title: "it's" })], [combo()]).rows);
    expect(sql).toContain('room_blocks is not empty');
    expect(sql).toContain("(7, 424, '2027-01-05', '2027-01-07', 3, 'it''s', '2026-12-21 15:45:29+07')");
    expect(sql).toContain('where exists (select 1 from public.rooms r where r.id = v.room_id);');
    expect(sql.trimEnd().endsWith('commit;')).toBe(true);
  });

  it('splits many rows into batches of 500', () => {
    const rows = Array.from({ length: 1001 }, (_, i) => ({ id: i + 1, roomId: 1, dateFrom: '2027-01-01', dateTo: '2027-01-01', units: 1, note: null, createdAt: null }));
    expect(buildBlockSql(rows).match(/insert into public\.room_blocks/g)).toHaveLength(3);
  });
});

describe('sqlValue', () => {
  it('quotes text and writes null', () => {
    expect(sqlValue("a'b")).toBe("'a''b'");
    expect(sqlValue(null)).toBe('null');
  });
});
