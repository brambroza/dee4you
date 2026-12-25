import type { Metadata } from 'next';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { TemplateEditor } from '@/components/template-editor';
import { Chip, Notice, PageHeader, Pagination, Segments } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { thaiDateTime } from '@/lib/format';
import { maskRecipient, mergeRules, mergeTemplates } from '@/lib/notify-plan';
import { EVENTS, RECIPIENTS, SAMPLE_BOOKING, variableValues, type Channel, type NotifyEvent } from '@/lib/notify-text';
import { int, text, type ParamValue } from '@/lib/params';
import { createAdminClient } from '@/lib/supabase/server';
import { resendNotification, saveRules, saveSmsProvider, saveSmtp, saveTemplate, testMail, testSms } from './actions';

export const metadata: Metadata = { title: 'แจ้งเตือน' };

const PATH = '/admin/notifications';
const PAGE_SIZE = 50;
const TABS = [
  { id: 'events', label: 'เหตุการณ์และผู้รับ' },
  { id: 'templates', label: 'ข้อความ' },
  { id: 'providers', label: 'ผู้ให้บริการ' },
  { id: 'log', label: 'ประวัติการส่ง' },
] as const;
const DETAILS: Record<string, string> = {
  'not-configured': 'ยังไม่ได้ตั้งค่าผู้ให้บริการ',
  'no-address': 'ผู้รับไม่มีอีเมลหรือเบอร์ในระบบ',
  'not-mobile': 'ไม่ใช่เบอร์มือถือ',
  'smtp-error': 'เซิร์ฟเวอร์อีเมลไม่รับ',
  'sms-rejected': 'ผู้ให้บริการไม่รับเบอร์นี้',
  'sms-network': 'ติดต่อผู้ให้บริการ SMS ไม่ได้',
  'sms-http-401': 'API key หรือ secret ไม่ถูกต้อง',
  'sms-http-402': 'เครดิต SMS ไม่พอ',
};
const KINDS: Record<string, string> = { guest: 'ผู้จอง', hotel: 'โรงแรม', admin: 'แอดมิน', test: 'ทดสอบ' };

/**
 * Thai reason for a log detail code.
 * @param detail code stored in notification_log
 * @returns Thai text, or an empty string for no detail
 */
function detailText(detail: string | null): string {
  if (!detail) return '';
  return DETAILS[detail] ?? (detail.startsWith('sms-http-') ? `ผู้ให้บริการ SMS ตอบรหัส ${detail.slice(9)}` : 'ส่งไม่สำเร็จ');
}

/**
 * Notification settings of the back office: rules, wording, providers and log.
 * @param props search parameters (tab, event, channel, page, ok, error)
 */
export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const tab = TABS.find((item) => item.id === text(params.tab))?.id ?? 'events';

  return (
    <main className="mx-auto flex max-w-[1000px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="แจ้งเตือน" subtitle="กำหนดว่าเหตุการณ์ใดส่งอีเมลหรือ SMS ถึงใคร และข้อความที่ส่ง" />
      <div className="max-w-full self-start">
        <Segments items={TABS.map((item) => ({ label: item.label, href: item.id === 'events' ? PATH : `${PATH}?tab=${item.id}`, current: item.id === tab }))} />
      </div>
      <Notice ok={text(params.ok)} error={text(params.error)} />
      {tab === 'events' ? <EventsTab supabase={supabase} /> : null}
      {tab === 'templates' ? <TemplatesTab supabase={supabase} event={text(params.event)} channel={text(params.channel)} /> : null}
      {tab === 'providers' ? <ProvidersTab supabase={supabase} /> : null}
      {tab === 'log' ? <LogTab supabase={supabase} page={int(params.page, 1, 1, 10000)} /> : null}
    </main>
  );
}

type Client = Awaited<ReturnType<typeof requireStaff>>['supabase'];

/**
 * Which event tells whom, and the back office recipients.
 * @param props database client of the signed-in staff
 */
async function EventsTab({ supabase }: { supabase: Client }) {
  const [{ data: ruleRows }, { data: settings }] = await Promise.all([
    supabase.from('notification_rules').select('event, recipient, email, sms'),
    supabase.from('notification_settings').select('admin_emails, admin_phones').maybeSingle(),
  ]);
  const rules = mergeRules((ruleRows ?? []) as { event: string; recipient: string; email: boolean; sms: boolean }[]);
  return (
    <form action={saveRules} className="flex flex-col gap-4">
      <div className="card overflow-x-auto">
        <table className="tbl min-w-[760px]">
          <thead>
            <tr>
              <th scope="col" className="w-[34%]">
                เหตุการณ์
              </th>
              {RECIPIENTS.map((recipient) => (
                <th key={recipient.id} scope="col" className="w-[22%]">
                  {recipient.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EVENTS.map((event) => (
              <tr key={event.id}>
                <th scope="row">
                  <div className="font-semibold">{event.name}</div>
                  <div className="text-[13px] text-muted">{event.hint}</div>
                </th>
                {RECIPIENTS.map((recipient) => (
                  <td key={recipient.id}>
                    <div className="flex flex-wrap gap-x-4">
                      {(['email', 'sms'] as const).map((channel) => (
                        <label key={channel} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5">
                          <input
                            type="checkbox"
                            name={`${event.id}:${recipient.id}:${channel}`}
                            defaultChecked={rules[event.id][recipient.id][channel]}
                            className="size-[18px] accent-deep"
                          />
                          <span>
                            {channel === 'email' ? 'อีเมล' : 'SMS'}
                            <span className="sr-only">
                              {' '}
                              ถึง{recipient.name} เมื่อ{event.name}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-[13px] text-muted">SMS คิดเครดิตต่อข้อความ อีเมลไม่มีค่าใช้จ่ายต่อฉบับ การจองใหม่และการยกเลิกยังส่งเข้า LINE ด้วยถ้าตั้งค่าไว้</div>
      <div className="card flex flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">ผู้รับฝั่งแอดมินระบบ</h2>
        <div className="flex flex-wrap gap-4">
          <div className="flex-[1_1_280px]">
            <label htmlFor="admin_emails" className="label">
              อีเมลที่รับแจ้ง (คั่นด้วยจุลภาค ไม่เกิน 10)
            </label>
            <input id="admin_emails" name="admin_emails" className="input" defaultValue={((settings?.admin_emails as string[] | null) ?? []).join(', ')} />
            <div className="mt-1 text-xs text-muted">เว้นว่าง = ส่งถึงเจ้าหน้าที่ทุกคนที่เปิดใช้งาน</div>
          </div>
          <div className="flex-[1_1_280px]">
            <label htmlFor="admin_phones" className="label">
              เบอร์มือถือที่รับ SMS (คั่นด้วยจุลภาค ไม่เกิน 10)
            </label>
            <input id="admin_phones" name="admin_phones" className="input" inputMode="tel" defaultValue={((settings?.admin_phones as string[] | null) ?? []).join(', ')} />
          </div>
        </div>
        <div className="text-[13px] text-muted">โรงแรมรับแจ้งตามอีเมลและเบอร์ที่บันทึกในหน้าโรงแรมแต่ละแห่ง ผู้จองรับตามบัญชีและเบอร์ที่กรอกตอนจอง</div>
      </div>
      <div>
        <SubmitButton>บันทึกการตั้งค่า</SubmitButton>
      </div>
    </form>
  );
}

/**
 * Wording of one event on one channel.
 * @param props database client and the event and channel picked in the URL
 */
async function TemplatesTab({ supabase, event: eventParam, channel: channelParam }: { supabase: Client; event: string; channel: string }) {
  const { data } = await supabase.from('notification_templates').select('event, channel, subject, body');
  const rows = (data ?? []) as { event: string; channel: string; subject: string; body: string }[];
  const templates = mergeTemplates(rows);
  const event: NotifyEvent = EVENTS.find((item) => item.id === eventParam)?.id ?? 'confirmed';
  const channel: Channel = channelParam === 'email' ? 'email' : 'sms';
  const current = templates[event][channel];
  const href = (e: string, c: string) => `${PATH}?tab=templates&event=${e}&channel=${c}`;
  return (
    <section className="flex flex-wrap items-start gap-4">
      <nav aria-label="เหตุการณ์" className="card flex flex-[1_1_200px] flex-col gap-0.5 p-2">
        {EVENTS.map((item) => (
          <Link
            key={item.id}
            href={href(item.id, channel)}
            aria-current={item.id === event ? 'page' : undefined}
            className={`flex min-h-11 items-center rounded-lg px-3 text-sm text-ink hover:text-ink ${item.id === event ? 'bg-tint font-semibold' : 'hover:bg-ground'}`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <div className="flex min-w-0 flex-[5_1_420px] flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[17px] font-semibold">{EVENTS.find((item) => item.id === event)?.name}</h2>
          <Segments
            items={[
              { label: 'SMS', href: href(event, 'sms'), current: channel === 'sms' },
              { label: 'อีเมล', href: href(event, 'email'), current: channel === 'email' },
            ]}
          />
        </div>
        <TemplateEditor
          key={`${event}:${channel}:${current.subject}:${current.body}`}
          action={saveTemplate}
          event={event}
          channel={channel}
          subject={current.subject}
          body={current.body}
          sample={variableValues(SAMPLE_BOOKING, 'ยืนยันแล้ว')}
          custom={rows.some((row) => row.event === event && row.channel === channel)}
        />
      </div>
    </section>
  );
}

/**
 * SMS account and mail server. Secrets are never read back: only whether one is stored.
 * @param props database client of the signed-in staff
 */
async function ProvidersTab({ supabase }: { supabase: Client }) {
  const [{ data: settings }, { data: secrets }] = await Promise.all([
    supabase.from('notification_settings').select('sms_sender, smtp_host, smtp_port, smtp_user, mail_from_name, mail_from_address').maybeSingle(),
    createAdminClient().from('notification_secrets').select('sms_api_key, sms_api_secret, smtp_password').maybeSingle(),
  ]);
  const hasKey = Boolean(secrets?.sms_api_key);
  const hasSecret = Boolean(secrets?.sms_api_secret);
  const hasPassword = Boolean(secrets?.smtp_password);
  const smsReady = hasKey && hasSecret && Boolean(settings?.sms_sender);
  const smtpReady = Boolean(settings?.smtp_host && settings?.mail_from_address);
  const envMail = !smtpReady && Boolean(process.env.SMTP_HOST);
  return (
    <section className="flex flex-wrap items-start gap-4">
      <div className="card flex min-w-0 flex-[1_1_380px] flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold">SMS (ThaiBulkSMS)</h2>
          {smsReady ? <Chip tone="ok">ตั้งค่าแล้ว</Chip> : <Chip tone="off">ยังไม่ได้ตั้งค่า</Chip>}
        </div>
        <form action={saveSmsProvider} className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-[1_1_160px]">
              <label htmlFor="sms_api_key" className="label">
                API key {hasKey ? '(บันทึกไว้แล้ว)' : ''}
              </label>
              <input id="sms_api_key" name="sms_api_key" type="password" autoComplete="off" className="input" placeholder={hasKey ? 'เว้นว่าง = ใช้ค่าเดิม' : 'วาง key'} />
            </div>
            <div className="flex-[1_1_160px]">
              <label htmlFor="sms_api_secret" className="label">
                API secret {hasSecret ? '(บันทึกไว้แล้ว)' : ''}
              </label>
              <input id="sms_api_secret" name="sms_api_secret" type="password" autoComplete="off" className="input" placeholder={hasSecret ? 'เว้นว่าง = ใช้ค่าเดิม' : 'วาง secret'} />
            </div>
          </div>
          <div>
            <label htmlFor="sms_sender" className="label">
              ชื่อผู้ส่ง (ต้องได้รับอนุมัติจากผู้ให้บริการก่อน พิมพ์ตัวพิมพ์เล็กใหญ่ให้ตรง)
            </label>
            <input id="sms_sender" name="sms_sender" className="input" maxLength={11} defaultValue={String(settings?.sms_sender ?? '')} />
            <div className="mt-1 text-xs text-muted">key ที่บันทึกแล้วจะไม่แสดงซ้ำ วางใหม่เมื่ออยากเปลี่ยนเท่านั้น</div>
          </div>
          <div>
            <SubmitButton>บันทึก SMS</SubmitButton>
          </div>
        </form>
        <form action={testSms} className="flex flex-wrap items-end gap-3 border-t border-line pt-4">
          <div className="flex-[1_1_180px]">
            <label htmlFor="sms_test_to" className="label">
              ส่งทดสอบไปที่เบอร์ (ใช้เครดิตจริง)
            </label>
            <input id="sms_test_to" name="to" type="tel" inputMode="tel" required className="input" placeholder="0812345678" />
          </div>
          <SubmitButton className="btn-outline">ส่ง SMS ทดสอบ</SubmitButton>
        </form>
      </div>

      <div className="card flex min-w-0 flex-[1_1_380px] flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold">อีเมล (SMTP)</h2>
          {smtpReady ? <Chip tone="ok">ตั้งค่าแล้ว</Chip> : envMail ? <Chip tone="info">ใช้ค่าจากเซิร์ฟเวอร์</Chip> : <Chip tone="off">ยังไม่ได้ตั้งค่า</Chip>}
        </div>
        <form action={saveSmtp} className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-[3_1_200px]">
              <label htmlFor="smtp_host" className="label">
                เซิร์ฟเวอร์
              </label>
              <input id="smtp_host" name="smtp_host" className="input" placeholder="smtp.example.com" defaultValue={String(settings?.smtp_host ?? '')} />
            </div>
            <div className="flex-[1_1_90px]">
              <label htmlFor="smtp_port" className="label">
                พอร์ต
              </label>
              <select id="smtp_port" name="smtp_port" className="input" defaultValue={String(settings?.smtp_port ?? 587)}>
                <option value="587">587</option>
                <option value="465">465</option>
                <option value="25">25</option>
                <option value="2525">2525</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex-[1_1_160px]">
              <label htmlFor="smtp_user" className="label">
                ชื่อผู้ใช้
              </label>
              <input id="smtp_user" name="smtp_user" autoComplete="off" className="input" defaultValue={String(settings?.smtp_user ?? '')} />
            </div>
            <div className="flex-[1_1_160px]">
              <label htmlFor="smtp_password" className="label">
                รหัสผ่าน {hasPassword ? '(บันทึกไว้แล้ว)' : ''}
              </label>
              <input id="smtp_password" name="smtp_password" type="password" autoComplete="off" className="input" placeholder={hasPassword ? 'เว้นว่าง = ใช้ค่าเดิม' : ''} />
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex-[1_1_160px]">
              <label htmlFor="mail_from_name" className="label">
                ชื่อผู้ส่ง
              </label>
              <input id="mail_from_name" name="mail_from_name" className="input" maxLength={80} placeholder="Hotel Fleet Card" defaultValue={String(settings?.mail_from_name ?? '')} />
            </div>
            <div className="flex-[1_1_160px]">
              <label htmlFor="mail_from_address" className="label">
                อีเมลผู้ส่ง
              </label>
              <input id="mail_from_address" name="mail_from_address" type="email" className="input" placeholder="no-reply@example.com" defaultValue={String(settings?.mail_from_address ?? '')} />
            </div>
          </div>
          <div className="text-xs text-muted">อีเมลตั้งรหัสผ่านและคำเชิญส่งจาก Supabase Auth แยกกัน ไม่ได้ใช้ค่าชุดนี้</div>
          <div>
            <SubmitButton>บันทึกอีเมล</SubmitButton>
          </div>
        </form>
        <form action={testMail} className="flex flex-wrap items-end gap-3 border-t border-line pt-4">
          <div className="flex-[1_1_180px]">
            <label htmlFor="mail_test_to" className="label">
              ส่งทดสอบไปที่อีเมล
            </label>
            <input id="mail_test_to" name="to" type="email" required className="input" placeholder="you@example.com" />
          </div>
          <SubmitButton className="btn-outline">ส่งอีเมลทดสอบ</SubmitButton>
        </form>
      </div>
    </section>
  );
}

/**
 * Every message sent or skipped, newest first.
 * @param props database client and page number
 */
async function LogTab({ supabase, page }: { supabase: Client; page: number }) {
  const from = (page - 1) * PAGE_SIZE;
  const { data, count } = await supabase
    .from('notification_log')
    .select('id, created_at, event, channel, recipient_kind, recipient, booking_id, status, detail, booking:bookings(code)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  const rows = (data ?? []) as never as {
    id: number;
    created_at: string;
    event: string;
    channel: string;
    recipient_kind: string;
    recipient: string;
    booking_id: number | null;
    status: 'sent' | 'failed' | 'skipped';
    detail: string | null;
    booking: { code: string } | { code: string }[] | null;
  }[];
  if (rows.length === 0) return <div className="card p-8 text-center text-muted">ยังไม่มีข้อความที่ส่ง</div>;
  return (
    <section className="flex flex-col gap-3">
      <div className="card overflow-x-auto">
        <table className="tbl tbl-cards md:min-w-[820px]">
          <thead>
            <tr>
              <th scope="col">เวลา</th>
              <th scope="col">ช่องทาง</th>
              <th scope="col">ถึง</th>
              <th scope="col">เหตุการณ์</th>
              <th scope="col">การจอง</th>
              <th scope="col">สถานะ</th>
              <th scope="col">
                <span className="sr-only">จัดการ</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const booking = Array.isArray(row.booking) ? row.booking[0] : row.booking;
              return (
                <tr key={row.id}>
                  <th scope="row" className="num whitespace-nowrap">
                    {thaiDateTime(row.created_at)}
                  </th>
                  <td data-label="ช่องทาง">{row.channel === 'sms' ? 'SMS' : 'อีเมล'}</td>
                  <td data-label="ถึง" className="[overflow-wrap:anywhere]">
                    {KINDS[row.recipient_kind] ?? row.recipient_kind} {row.recipient === '-' ? '' : maskRecipient(row.recipient)}
                  </td>
                  <td data-label="เหตุการณ์">{row.event === 'test' ? 'ทดสอบ' : (EVENTS.find((event) => event.id === row.event)?.name ?? row.event)}</td>
                  <td data-label="การจอง">{row.booking_id && booking ? <Link href={`/admin/bookings/${row.booking_id}`}>{booking.code}</Link> : '-'}</td>
                  <td data-label="สถานะ">
                    {row.status === 'sent' ? <Chip tone="ok">ส่งแล้ว</Chip> : row.status === 'failed' ? <Chip tone="warn">ไม่สำเร็จ</Chip> : <Chip tone="off">ไม่ได้ส่ง</Chip>}
                    {row.detail ? <div className="mt-0.5 text-xs text-muted">{detailText(row.detail)}</div> : null}
                  </td>
                  <td data-label="">
                    {row.status === 'failed' && row.event !== 'test' && row.booking_id ? (
                      <form action={resendNotification}>
                        <input type="hidden" name="log_id" value={row.id} />
                        <SubmitButton className="btn-outline whitespace-nowrap" label={`ส่งซ้ำ ${row.channel === 'sms' ? 'SMS' : 'อีเมล'} ถึง${KINDS[row.recipient_kind] ?? ''}`}>
                          ส่งซ้ำ
                        </SubmitButton>
                      </form>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pageSize={PAGE_SIZE} total={count ?? 0} path={PATH} query={{ tab: 'log' }} />
    </section>
  );
}
