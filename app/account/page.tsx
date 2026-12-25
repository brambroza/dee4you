import type { Metadata } from 'next';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { Field, Notice } from '@/components/ui';
import { Brand } from '@/components/brand';
import { getViewer } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { changePassword } from './actions';

export const metadata: Metadata = { title: 'บัญชีของฉัน' };

/**
 * Account page of any signed-in user: who is signed in and a form to change
 * the password.
 * @param props search parameters carrying a message code
 */
export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const viewer = await getViewer();
  const home = viewer.member ? '/' : viewer.hotelUser && !viewer.staffId ? '/hotel' : '/admin/bookings';
  const name = viewer.member ? `${viewer.member.first_name} ${viewer.member.last_name}`.trim() : viewer.hotelUser && !viewer.staffId ? viewer.hotelUser.name || 'บัญชีโรงแรม' : 'เจ้าหน้าที่ระบบ';
  return (
    <div className="min-h-screen">
      <header className="bg-sky">
        <div className="mx-auto flex max-w-[1120px] px-6 py-3">
          <Brand />
        </div>
      </header>
      <main className="mx-auto flex max-w-[420px] flex-col gap-6 px-6 py-8">
        <nav aria-label="เส้นทาง" className="text-sm">
          <Link href={home}>← กลับ</Link>
        </nav>
        <div>
          <h1 className="text-[28px] leading-tight font-bold">บัญชีของฉัน</h1>
          <p className="text-sm text-muted">
            {name ? `${name} · ` : ''}
            <span className="break-all">{viewer.email}</span>
          </p>
        </div>
        <Notice ok={text(params.ok)} error={text(params.error)} />
        <form action={changePassword} className="card flex flex-col gap-4 p-6">
          <h2 className="font-semibold">เปลี่ยนรหัสผ่าน</h2>
          {/* Lets password managers attach the new password to the right account. */}
          <input type="text" name="username" autoComplete="username" defaultValue={viewer.email} readOnly hidden />
          <Field label="รหัสผ่านปัจจุบัน" htmlFor="current">
            <input id="current" name="current" type="password" autoComplete="current-password" required className="input" />
          </Field>
          <Field label="รหัสผ่านใหม่" htmlFor="password" hint="อย่างน้อย 8 ตัวอักษร">
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
          </Field>
          <Field label="พิมพ์รหัสผ่านใหม่อีกครั้ง" htmlFor="confirm">
            <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="input" />
          </Field>
          <SubmitButton>เปลี่ยนรหัสผ่าน</SubmitButton>
        </form>
        <form action="/auth/signout" method="post">
          <button type="submit" className="btn-outline w-full">
            ออกจากระบบ
          </button>
        </form>
      </main>
    </div>
  );
}
