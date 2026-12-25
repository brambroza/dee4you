/**
 * Browser smoke test of the notification settings in the back office: rules,
 * wording, providers, the log, and one booking event from end to end.
 *
 * Local database only. No SMS account is stored while messages are sent, so
 * nothing leaves the machine. The wrapper prepares one pending booking:
 *   SMOKE_URL, DEV_PASSWORD, SMOKE_STAFF, SMOKE_MEMBER, NOTIFY_BOOKING (id), NOTIFY_CODE,
 *   MAILPIT_URL (optional), SMOKE_OUT (optional)
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Page } from 'playwright-core';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const mailpit = process.env.MAILPIT_URL ?? 'http://127.0.0.1:55324';
const out = process.env.SMOKE_OUT ?? '';
const axeSource = readFileSync(join(process.cwd(), 'node_modules/axe-core/axe.min.js'), 'utf8');
const FAKE_KEY = 'smoke-key-not-real-1234567890';

/**
 * Read a required environment variable.
 * @param name variable name
 * @returns its value
 */
function need(name: string): string {
  const value = process.env[name] ?? '';
  if (!value) throw new Error(`Set ${name}`);
  return value;
}

/**
 * Record one check.
 * @param name what is being checked
 * @param condition whether it holds
 */
function check(name: string, condition: boolean): void {
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}`);
  if (!condition) process.exitCode = 1;
}

/**
 * Wait until a text is on the page.
 * @param page page to look at
 * @param text text to wait for
 * @returns whether the text appeared in time
 */
async function seen(page: Page, text: string | RegExp): Promise<boolean> {
  return page.getByText(text).first().waitFor({ timeout: 12_000 }).then(() => true, () => false);
}

/**
 * Run the axe rules (WCAG 2 A and AA) and fail on serious or critical findings.
 * @param page page to audit
 * @param name page name for the report
 */
async function audit(page: Page, name: string): Promise<void> {
  await page.addScriptTag({ content: axeSource });
  const found = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Document, options: object) => Promise<{ violations: { id: string; impact: string | null; nodes: { target: unknown[] }[] }[] }> } }).axe;
    const result = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map((violation) => `${violation.id} x${violation.nodes.length} (${violation.nodes.slice(0, 4).map((node) => String(node.target[0] ?? '')).join(' | ')})`);
  });
  check(`accessibility: ${name}${found.length > 0 ? ` -> ${found.join('; ')}` : ''}`, found.length === 0);
  if (out) await page.screenshot({ path: join(out, `notify-${name}.png`), fullPage: true });
}

/**
 * Wait for an e-mail in the local Mailpit inbox.
 * @param subject text the subject must contain
 * @returns whether such a message arrived within ten seconds
 */
async function mailArrived(subject: string): Promise<boolean> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await fetch(`${mailpit}/api/v1/messages?limit=30`).catch(() => null);
    const body = response?.ok ? ((await response.json()) as { messages?: { Subject: string }[] }) : null;
    if (body?.messages?.some((message) => message.Subject.includes(subject))) return true;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

/**
 * Submit the form a button belongs to and wait for the redirect.
 * @param page page with the form
 * @param name visible name of the button
 */
async function submit(page: Page, name: string): Promise<void> {
  await Promise.all([page.waitForURL(/(ok|error)=/), page.getByRole('button', { name, exact: true }).first().click()]);
}

/**
 * Run every check.
 */
async function main(): Promise<void> {
  if (!/^http:\/\/(localhost|127\.0\.0\.1):/.test(base)) throw new Error('This test writes data: local address only');
  const bookingId = need('NOTIFY_BOOKING');
  const code = need('NOTIFY_CODE');
  const path = `${base}/admin/notifications`;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'th-TH' });
    const page = await context.newPage();
    page.on('dialog', (dialog) => void dialog.accept());
    page.on('pageerror', (error) => check(`no page error (${error.message})`, false));
    await page.goto(`${base}/login`);
    await page.fill('#email', need('SMOKE_STAFF'));
    await page.fill('#password', need('DEV_PASSWORD'));
    await Promise.all([page.waitForURL((url) => !url.pathname.startsWith('/login')), page.click('button[type=submit]')]);

    // Rules
    await page.getByRole('link', { name: 'แจ้งเตือน' }).first().click();
    check('staff open the notification page from the menu', (await seen(page, 'ผู้รับฝั่งแอดมินระบบ')) && page.url().startsWith(path));
    check('the table has two channels for each of 8 events and 3 recipients', (await page.locator('table input[type=checkbox]').count()) === 48);
    check('defaults: new booking tells the back office by SMS, check-in tells nobody', (await page.isChecked('[name="new:admin:sms"]')) && !(await page.isChecked('[name="checkin:admin:email"]')));
    await audit(page, 'events');
    await page.check('[name="checkin:admin:email"]');
    await page.uncheck('[name="new:admin:sms"]');
    await page.fill('#admin_emails', 'Smoke-Ops@example.test, smoke-two@example.test');
    await page.fill('#admin_phones', '081-234-5678');
    await submit(page, 'บันทึกการตั้งค่า');
    check('rules are saved', await seen(page, 'บันทึกแล้ว'));
    check(
      'saved rules and recipients come back',
      (await page.isChecked('[name="checkin:admin:email"]')) &&
        !(await page.isChecked('[name="new:admin:sms"]')) &&
        (await page.inputValue('#admin_emails')) === 'smoke-ops@example.test, smoke-two@example.test' &&
        (await page.inputValue('#admin_phones')) === '0812345678',
    );
    await page.fill('#admin_phones', '02-123-4567');
    await submit(page, 'บันทึกการตั้งค่า');
    check('a land line is refused as an SMS recipient', await seen(page, 'ข้อมูลการแจ้งเตือนไม่ถูกต้อง'));

    // Wording
    await page.goto(`${path}?tab=templates`);
    check('the editor opens on the confirmation SMS with a count', (await seen(page, /ตัวอักษรก่อนแทนตัวแปร ใช้ราว 1 เครดิต/)) && (await page.inputValue('#tpl-body')).includes('{รหัสจอง}'));
    check('the preview fills the placeholders', await seen(page, /ยืนยันแล้ว HB-000123 โรงแรมตัวอย่าง/));
    await audit(page, 'templates');
    await page.fill('#tpl-body', 'ทดสอบ smoke ');
    await page.getByRole('button', { name: '{รหัสจอง}', exact: true }).click();
    check('a placeholder button adds to the text and the preview follows', (await page.inputValue('#tpl-body')) === 'ทดสอบ smoke {รหัสจอง}' && (await seen(page, 'ทดสอบ smoke HB-000123')));
    await page.fill('#tpl-body', 'ก'.repeat(71));
    check('a long SMS shows two credits', await seen(page, /71 ตัวอักษรก่อนแทนตัวแปร ใช้ราว 2 เครดิต/));
    await page.fill('#tpl-body', 'smoke ยืนยัน {รหัสจอง}');
    await submit(page, 'บันทึกข้อความ');
    check('wording is saved and kept', (await seen(page, 'บันทึกแล้ว')) && (await page.inputValue('#tpl-body')) === 'smoke ยืนยัน {รหัสจอง}');
    await page.getByRole('link', { name: 'อีเมล', exact: true }).click();
    await page.waitForURL(/channel=email/);
    check('the e-mail wording has a subject', (await page.inputValue('#tpl-subject')).includes('ยืนยันการจอง'));
    await page.fill('#tpl-subject', 'SMOKE ยืนยัน {รหัสจอง}');
    await submit(page, 'บันทึกข้อความ');
    check('the e-mail subject is saved', (await page.inputValue('#tpl-subject')) === 'SMOKE ยืนยัน {รหัสจอง}');

    // Providers, before any account is stored
    await page.goto(`${path}?tab=providers`);
    check('SMS shows as not set up', (await seen(page, 'SMS (ThaiBulkSMS)')) && (await page.getByText('ยังไม่ได้ตั้งค่า').count()) >= 1);
    await audit(page, 'providers');
    await page.fill('#sms_test_to', '0812345678');
    await submit(page, 'ส่ง SMS ทดสอบ');
    check('a test SMS without an account is not sent', await seen(page, 'ส่งทดสอบไม่สำเร็จ'));
    await page.fill('#mail_test_to', 'smoke-test@example.test');
    await submit(page, 'ส่งอีเมลทดสอบ');
    check('a test e-mail is sent through the local mail server', (await seen(page, 'ส่งข้อความทดสอบแล้ว')) && (await mailArrived('[ทดสอบ] SMOKE ยืนยัน HB-000123')));
    await page.fill('#mail_test_to', 'x@example.test');
    await page.fill('#smtp_host', 'smtp.example.test');
    await submit(page, 'บันทึกอีเมล');
    check('a mail server without a sender address is refused', await seen(page, 'ข้อมูลผู้ให้บริการไม่ถูกต้อง'));

    // The member who booked keeps a page open while staff work
    const memberContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
    const member = await memberContext.newPage();
    member.on('dialog', (dialog) => void dialog.accept());
    member.on('pageerror', (error) => check(`no page error (${error.message})`, false));
    await member.goto(`${base}/login`);
    await member.fill('#email', need('SMOKE_MEMBER'));
    await member.fill('#password', need('DEV_PASSWORD'));
    await Promise.all([member.waitForURL((url) => !url.pathname.startsWith('/login')), member.click('button[type=submit]')]);
    const memberBell = member.getByRole('button', { name: /^แจ้งเตือน/ });
    check('the member has a bell with nothing unread', (await memberBell.getAttribute('aria-label')) === 'แจ้งเตือน');
    const staffBell = page.getByRole('button', { name: /^แจ้งเตือน/ });
    check('staff have a bell in the top bar', (await staffBell.count()) === 1);

    // A booking event from end to end
    await page.goto(`${base}/admin/bookings/${bookingId}`);
    await submit(page, 'ยืนยันการจอง');
    check('staff confirm the prepared booking', await seen(page, 'เปลี่ยนสถานะแล้ว'));
    check('the guest gets the confirmation with the saved subject', await mailArrived(`SMOKE ยืนยัน ${code}`));

    // Bell and snackbar of the member
    await member.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    const snack = member.locator('[role=status][aria-live=polite]').last();
    check('the member gets a snackbar about the confirmation', await snack.getByText('การจองของคุณได้รับการยืนยัน').waitFor({ timeout: 12_000 }).then(() => true, () => false));
    check('the snackbar names the booking', ((await snack.innerText()) ?? '').includes(code));
    check('the bell counts one unread', (await memberBell.getAttribute('aria-label')) === 'แจ้งเตือน ยังไม่อ่าน 1 รายการ');
    await audit(member, 'member-snackbar');
    await memberBell.click();
    check('the list under the bell has the item', (await member.locator('#inbox-panel').getByText(code).count()) === 1);
    check('opening the bell hides the snackbar and clears the count', (await snack.getByText('การจองของคุณได้รับการยืนยัน').count()) === 0 && (await memberBell.getAttribute('aria-label')) === 'แจ้งเตือน');
    await audit(member, 'member-bell');
    await member.keyboard.press('Escape');
    check('Escape closes the list', (await member.locator('#inbox-panel').count()) === 0);
    await member.waitForTimeout(600);
    await member.reload();
    check('the item stays read after a reload', (await member.getByRole('button', { name: /^แจ้งเตือน/ }).getAttribute('aria-label')) === 'แจ้งเตือน');
    await member.getByRole('button', { name: /^แจ้งเตือน/ }).click();
    await Promise.all([member.waitForURL(new RegExp(`/bookings/${bookingId}$`)), member.locator('#inbox-panel').getByText(code).click()]);
    check('an item opens its booking', await seen(member, code));

    // The member cancels: staff are told
    await Promise.all([member.waitForURL(/ok=/), member.getByRole('button', { name: 'ยกเลิกการจองนี้' }).click()]);
    check('the member cancels the booking', await seen(member, 'ยกเลิกการจองแล้ว'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    const staffSnack = page.locator('[role=status][aria-live=polite]').last();
    check('staff get a snackbar about the cancellation', await staffSnack.getByText('ผู้จองยกเลิกการจอง').waitFor({ timeout: 12_000 }).then(() => true, () => false));
    check('the staff bell counts it', /ยังไม่อ่าน \d+ รายการ/.test((await staffBell.getAttribute('aria-label')) ?? ''));
    await Promise.all([page.waitForURL(new RegExp(`/admin/bookings/${bookingId}$`)), staffSnack.getByRole('link', { name: 'ดู' }).click()]);
    check('the snackbar link opens the booking in the back office', await seen(page, code));
    const apiStatus = await memberContext.request.get(`${base}/api/inbox?for=nobody`).then((response) => response.status());
    check('the feed refuses an unknown audience', apiStatus === 400);
    const staffFeed = await memberContext.request.get(`${base}/api/inbox?for=staff`).then((response) => response.json() as Promise<{ items: unknown[] }>);
    check('a member asking for the staff feed gets nothing', Array.isArray(staffFeed.items) && staffFeed.items.length === 0);
    await page.goto(`${path}?tab=log`);
    const rows = page.locator('tbody tr').filter({ hasText: code });
    await rows.first().waitFor({ timeout: 12_000 }).catch(() => undefined);
    const texts = await rows.allInnerTexts();
    check('the log has the e-mail to the guest as sent', texts.some((row) => row.includes('อีเมล') && row.includes('ผู้จอง') && row.includes('ส่งแล้ว')));
    check('the log says the SMS to the guest was not sent for lack of an account', texts.some((row) => row.includes('SMS') && row.includes('ผู้จอง') && row.includes('ยังไม่ได้ตั้งค่าผู้ให้บริการ')));
    check('the log hides part of the number', texts.some((row) => row.includes('081-xxx-5678')) && !texts.some((row) => row.includes('0812345678')));
    check('the log lists the test messages', (await page.locator('tbody tr').filter({ hasText: 'ทดสอบ' }).count()) >= 2);
    await audit(page, 'log');

    // Storing an account: the secret is never shown again
    await page.goto(`${path}?tab=providers`);
    await page.fill('#sms_api_key', FAKE_KEY);
    await page.fill('#sms_api_secret', `${FAKE_KEY}-secret`);
    await page.fill('#sms_sender', 'SmokeTest');
    await submit(page, 'บันทึก SMS');
    const html = await page.content();
    check('the SMS account is stored and shows as set up', (await seen(page, 'ตั้งค่าแล้ว')) && (await page.inputValue('#sms_sender')) === 'SmokeTest');
    check('the stored key is not sent back to the browser', !html.includes(FAKE_KEY) && (await page.inputValue('#sms_api_key')) === '');

    // A member cannot open the page
    const other = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
    const guest = await other.newPage();
    await guest.goto(`${path}?tab=providers`);
    check('a visitor without a sign-in is sent to the login page', guest.url().includes('/login'));
  } finally {
    await browser.close();
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'smoke test failed');
  process.exitCode = 1;
});
