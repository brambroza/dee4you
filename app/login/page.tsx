import { SiteFooter } from '@/components/site-footer';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { SubmitButton } from '@/components/submit-button';
import { Brand } from '@/components/brand';
import { Field, Notice } from '@/components/ui';
import { text, type ParamValue } from '@/lib/params';
import { emailSchema } from '@/lib/schemas';
import { EMAIL_COOKIE } from '@/lib/session';
import { sendPasswordLink, signIn } from './actions';

export const metadata: Metadata = { title: 'เข้าสู่ระบบ' };

/**
 * Login page with a second form to get a password link.
 * @param props search parameters carrying a message code
 */
export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const saved = emailSchema.safeParse({ email: (await cookies()).get(EMAIL_COOKIE)?.value });
  const savedEmail = saved.success ? saved.data.email : '';
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-sky">
        <div className="mx-auto flex max-w-[1120px] px-6 py-3">
          <Brand />
        </div>
      </header>
      <main className="mx-auto flex w-full min-w-0 max-w-[420px] grow flex-col gap-6 px-6 py-12">
        <div>
          <h1 className="text-[28px] leading-tight font-bold">เข้าสู่ระบบ</h1>
          <p className="text-sm text-muted">ระบบจองห้องพักสำหรับองค์กร</p>
        </div>
        <Notice ok={text(params.ok)} error={text(params.error)} />
        <form action={signIn} className="card flex flex-col gap-4 p-6">
          <Field label="อีเมล" htmlFor="email">
            <input id="email" name="email" type="email" autoComplete="username" required defaultValue={savedEmail} className="input" />
          </Field>
          <Field label="รหัสผ่าน" htmlFor="password">
            <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
          </Field>
          <div>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="remember" defaultChecked={savedEmail !== ''} aria-describedby="remember-hint" /> จำการเข้าสู่ระบบในเครื่องนี้
            </label>
            <p id="remember-hint" className="text-xs text-muted">
              เปิดเบราว์เซอร์ครั้งหน้าไม่ต้องเข้าสู่ระบบใหม่ อย่าเลือกถ้าใช้เครื่องร่วมกับผู้อื่น ส่วนรหัสผ่าน ให้เบราว์เซอร์บันทึกได้เมื่อมีคำถามขึ้น
            </p>
          </div>
          <SubmitButton>เข้าสู่ระบบ</SubmitButton>
        </form>
        <details className="card p-6">
          <summary className="cursor-pointer font-semibold">เข้าใช้ครั้งแรก หรือลืมรหัสผ่าน</summary>
          <form action={sendPasswordLink} className="mt-4 flex flex-col gap-4">
            <p className="text-sm text-muted">กรอกอีเมลที่ลงทะเบียนไว้ ระบบจะส่งลิงก์ให้ตั้งรหัสผ่านใหม่</p>
            <Field label="อีเมล" htmlFor="reset-email">
              <input id="reset-email" name="email" type="email" autoComplete="email" required className="input" />
            </Field>
            <SubmitButton className="btn-outline">ส่งลิงก์ตั้งรหัสผ่าน</SubmitButton>
          </form>
        </details>
      </main>
      <SiteFooter />
    </div>
  );
}
