import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { loadTables } from '../legacy-import/dump-reader';
/** Check how the hotel users of the old dump map onto the hotels of the local database (counts only). */
function main(): void {
  const t = loadTables(resolve('dbold'), '582z_', ['users', 'profiles'] as never) as Record<string, Record<string, string | null>[]>;
  const q = (sql: string): string[] => execFileSync('psql', ['postgresql://postgres:postgres@127.0.0.1:55322/postgres', '-Atc', sql], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
  const hotels = new Set(q('select id from hotels'));
  const activeHotels = new Set(q('select id from hotels where is_active'));
  const taken = new Set(q("select lower(email::text) from members union select lower(email::text) from staff"));
  const users = (t.users ?? []).filter((u) => u.group_id === '3');
  const c: Record<string, number> = {};
  const add = (k: string): void => void (c[k] = (c[k] ?? 0) + 1);
  const perHotel = new Map<string, number>();
  const emails = new Set<string>();
  for (const u of users) {
    add('all');
    if (u.active !== '1') { add('inactive'); continue; }
    const email = (u.email ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { add('bad email'); continue; }
    if (emails.has(email)) { add('duplicate email'); continue; }
    if (taken.has(email)) { add('email is a member or staff'); continue; }
    if (!u.organ_id || !hotels.has(u.organ_id)) { add('no hotel in new system'); continue; }
    if (!/^[0-9a-f]{40}$/.test((u.password ?? '').toLowerCase()) || !/^[\x20-\x7e]{1,40}$/.test(u.salt ?? '')) add('unusable hash (account still made)');
    if (!activeHotels.has(u.organ_id)) add('hotel inactive (account still made)');
    emails.add(email);
    perHotel.set(u.organ_id, (perHotel.get(u.organ_id) ?? 0) + 1);
    add('usable');
  }
  console.log(JSON.stringify(c, null, 1), 'hotels covered', perHotel.size, 'of', hotels.size, 'hotels with >1 account', [...perHotel.values()].filter((n) => n > 1).length);
  const profiles = new Set((t.profiles ?? []).map((p) => p.user_id));
  console.log('hotel users with a profile row', users.filter((u) => profiles.has(u.id)).length, 'example domains test/example', users.filter((u) => /example|test/.test(u.email ?? '')).length);
}
main();
