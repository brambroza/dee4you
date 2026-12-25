import { SiteFooter } from '@/components/site-footer';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { Brand } from '@/components/brand';
import { Field, Notice } from '@/components/ui';
import { text, type ParamValue } from '@/lib/params';
import { mustChangePassword } from '@/lib/password-gate';
import { createClient } from '@/lib/supabase/server';
import { setPassword } from './actions';

export const metadata: Metadata = { title: 'ตั้งรหัสผ่าน' };

/**
 * Page to choose a password after opening an invitation or reset link.
 * @param props search parameters carrying a message code
 */
export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login?error=auth/invalid-link');
  const forced = mustChangePassword(data.user);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-sky">
        <div className="mx-auto flex max-w-[1120px] px-6 py-3">
          <Brand />
        </div>
      </header>
      <main className="mx-auto flex w-full min-w-0 max-w-[420px] grow flex-col gap-6 px-6 py-12">
        <div>
          <h1 className="text-[28px] leading-tight font-bold">{forced ? 'ตั้งรหัสผ่านใหม่ก่อนใช้งาน' : 'ตั้งรหัสผ่าน'}</h1>
          <p className="text-sm text-muted">{data.user.email}</p>
        </div>
        {forced ? (
          <div role="status" className="rounded-lg border border-info bg-info-bg px-4 py-3 text-sm text-info">
            คุณเข้าสู่ระบบด้วยรหัสผ่านจากระบบเดิม เพื่อความปลอดภัย กรุณาตั้งรหัสผ่านใหม่ที่ไม่ซ้ำกับรหัสเดิมก่อนใช้งานต่อ
          </div>
        ) : null}
        <Notice error={text(params.error)} />
        <form action={setPassword} className="card flex flex-col gap-4 p-6">
          <Field label="รหัสผ่านใหม่" htmlFor="password" hint="อย่างน้อย 8 ตัวอักษร">
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
          </Field>
          <Field label="พิมพ์รหัสผ่านอีกครั้ง" htmlFor="confirm">
            <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="input" />
          </Field>
          <SubmitButton>บันทึกรหัสผ่าน</SubmitButton>
        </form>
        {forced ? (
          <form action="/auth/signout" method="post" className="text-center">
            <button type="submit" className="min-h-11 text-sm text-muted underline">
              ออกจากระบบ
            </button>
          </form>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
