/**
 * Local development only: creates three sign-ins with a known password in the
 * local Supabase stack so the app can be tried end to end.
 *
 *   staff         dev-staff@example.test
 *   company admin first member of company 136 (group "ผู้บริหาร")
 *   member        first member of company 136 in group 86
 *
 * Refuses to run against anything but a local Supabase URL.
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
const password = process.env.DEV_PASSWORD ?? '';

/**
 * Create or update the three development sign-ins.
 */
async function main(): Promise<void> {
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url)) throw new Error('This script runs only against local Supabase');
  if (!key || password.length < 8) throw new Error('Set SUPABASE_SERVICE_ROLE_KEY and DEV_PASSWORD (8+ characters)');
  const admin = createClient(url, key, { auth: { persistSession: false } });

  await admin.from('staff').upsert({ email: 'dev-staff@example.test', name: 'Dev Staff' }, { onConflict: 'email' });
  const { data: boss } = await admin.from('members').select('id, email').eq('company_id', 136).eq('group_id', 84).order('id').limit(1).single();
  const { data: seller } = await admin.from('members').select('id, email').eq('company_id', 136).eq('group_id', 86).order('id').limit(1).single();
  if (!boss || !seller) throw new Error('Imported members not found; load the legacy import first');
  await admin.from('members').update({ role: 'admin' }).eq('id', boss.id);

  const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
  for (const [label, email] of [['staff', 'dev-staff@example.test'], ['company-admin', boss.email], ['member', seller.email]] as const) {
    const existing = list?.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    const result = existing
      ? await admin.auth.admin.updateUserById(existing.id, { password })
      : await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (result.error) throw new Error(`${label}: ${result.error.message}`);
    console.log(`${label}: ready`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
