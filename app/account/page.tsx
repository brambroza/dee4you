import { SiteFooter } from '@/components/site-footer';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { Field, Notice } from '@/components/ui';
import { Brand } from '@/components/brand';
import { AvatarUpload } from '@/components/avatar-upload';
import { getViewer } from '@/lib/auth';
import { avatarUrl, initialOf } from '@/lib/profile';
import { loadProfile } from '@/lib/queries';
import { text, type ParamValue } from '@/lib/params';
import { changePassword, deleteAvatar, saveProfile, saveTaxProfile, uploadAvatar } from './actions';

export const metadata: Metadata = { title: 'บัญชีของฉัน' };

/**
 * Account page of any signed-in user: profile picture, personal details,
 * tax invoice details and a form to change the password.
 * @param props search parameters carrying a message code
 */
export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const viewer = await getViewer();
  const home = viewer.member ? '/' : viewer.hotelUser && !viewer.staffId ? '/hotel' : '/admin/bookings';
  const isHotel = Boolean(viewer.hotelUser && !viewer.staffId);
  const [profile, staff, own] = await Promise.all([
    loadProfile(viewer.supabase, viewer.userId),
    viewer.staffId && !viewer.member ? viewer.supabase.from('staff').select('name').eq('id', viewer.staffId).maybeSingle() : null,
    viewer.member ? viewer.supabase.from('members').select('mobile').eq('id', viewer.member.id).maybeSingle() : null,
  ]);
  const ownName = viewer.member ? `${viewer.member.first_name} ${viewer.member.last_name}`.trim() : isHotel ? (viewer.hotelUser?.name ?? '') : String(staff?.data?.name ?? '');
  const name = ownName || (viewer.member ? '' : isHotel ? 'บัญชีโรงแรม' : 'เจ้าหน้าที่ระบบ');
  const phone = viewer.member ? String(own?.data?.mobile ?? '') : profile.phone;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-sky">
        <div className="mx-auto flex max-w-[1120px] px-6 py-3">
          <Brand />
        </div>
      </header>
      <main className="mx-auto flex w-full min-w-0 max-w-[960px] grow flex-col gap-6 px-4 py-8 sm:px-6">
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
        <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)] md:items-start">
          <aside className="flex flex-col gap-4 md:sticky md:top-4">
            <section aria-labelledby="avatar-title" className="card flex flex-col gap-4 p-5 sm:p-6">
              <h2 id="avatar-title" className="font-semibold">
                รูปโปรไฟล์
              </h2>
              <AvatarUpload url={avatarUrl(profile.avatar_path)} initial={initialOf(name || viewer.email)} upload={uploadAvatar} remove={deleteAvatar} />
            </section>
            <form action="/auth/signout" method="post" className="hidden md:block">
              <button type="submit" className="btn-outline w-full">
                ออกจากระบบ
              </button>
            </form>
          </aside>
          <div className="flex min-w-0 flex-col gap-6">
            <form action={saveProfile} className="card flex flex-col gap-4 p-5 sm:p-6">
              <h2 className="font-semibold">ข้อมูลส่วนตัว</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {viewer.member ? (
                  <>
                    <Field label="ชื่อ" htmlFor="first_name">
                      <input id="first_name" name="first_name" autoComplete="given-name" defaultValue={viewer.member.first_name} maxLength={100} required className="input" />
                    </Field>
                    <Field label="นามสกุล" htmlFor="last_name">
                      <input id="last_name" name="last_name" autoComplete="family-name" defaultValue={viewer.member.last_name} maxLength={100} className="input" />
                    </Field>
                  </>
                ) : (
                  <Field label="ชื่อ-นามสกุล" htmlFor="first_name" className="sm:col-span-2">
                    <input id="first_name" name="first_name" autoComplete="name" defaultValue={ownName} maxLength={100} required className="input" />
                  </Field>
                )}
                <Field label="เบอร์โทร" htmlFor="phone">
                  <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={phone} maxLength={30} className="input" />
                </Field>
                <Field label="อีเมล" htmlFor="email" hint="ใช้เข้าสู่ระบบ แก้ไขที่นี่ไม่ได้">
                  <input id="email" type="email" value={viewer.email} readOnly className="input bg-tint text-muted" />
                </Field>
              </div>
              <SubmitButton>บันทึกข้อมูลส่วนตัว</SubmitButton>
            </form>
            <form id="tax" action={saveTaxProfile} className="card flex scroll-mt-4 flex-col gap-4 p-5 sm:p-6">
              <div>
                <h2 className="font-semibold">ข้อมูลออกใบกำกับภาษี</h2>
                <p className="text-sm text-muted">เก็บไว้ใช้ตอนขอใบกำกับภาษี เว้นว่างทุกช่องแล้วบันทึกเพื่อลบข้อมูล</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="ชื่อบุคคลหรือบริษัท" htmlFor="tax_name" className="sm:col-span-2">
                  <input id="tax_name" name="tax_name" autoComplete="organization" defaultValue={profile.tax_name} maxLength={200} className="input" />
                </Field>
                <Field label="เลขประจำตัวผู้เสียภาษี" htmlFor="tax_id" hint="13 หลัก">
                  <input id="tax_id" name="tax_id" inputMode="numeric" autoComplete="off" defaultValue={profile.tax_id} maxLength={17} pattern="[0-9 \-]{13,17}" className="input" />
                </Field>
                <Field label="สาขา" htmlFor="tax_branch" hint="เช่น สำนักงานใหญ่ หรือ 00001">
                  <input id="tax_branch" name="tax_branch" autoComplete="off" defaultValue={profile.tax_branch} maxLength={100} className="input" />
                </Field>
                <Field label="ที่อยู่ตามใบกำกับภาษี" htmlFor="tax_address" className="sm:col-span-2">
                  <textarea id="tax_address" name="tax_address" rows={3} autoComplete="street-address" defaultValue={profile.tax_address} maxLength={500} className="input" />
                </Field>
              </div>
              <SubmitButton>บันทึกข้อมูลใบกำกับภาษี</SubmitButton>
            </form>
            <form action={changePassword} className="card flex flex-col gap-4 p-5 sm:p-6">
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
            <form action="/auth/signout" method="post" className="md:hidden">
              <button type="submit" className="btn-outline w-full">
                ออกจากระบบ
              </button>
            </form>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
