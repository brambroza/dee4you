/**
 * Browser smoke test of the public channel: search and book without an
 * account, pay by PromptPay QR, attach a slip, staff refuse and accept it,
 * refund after a cancel, self cancel, lookup and expiry.
 *
 * Local database only. The wrapper clears the PromptPay settings and old
 * test bookings and passes:
 *   SMOKE_URL, DEV_PASSWORD, SMOKE_STAFF, PUBLIC_SLUG, PUBLIC_ROOM_ID,
 *   SMOKE_DB (connection string of the local database), SMOKE_OUT (optional)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';
import sharp from 'sharp';
import { promptPayQr } from '../../lib/payment-qr';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const out = process.env.SMOKE_OUT ?? '';
const mailpit = process.env.SMOKE_MAILPIT ?? 'http://127.0.0.1:55324';
const PAY_ID = '0812345678';
const GUEST_MAIL = 'smoke-public@example.test';
const GUEST_PHONE = '0898765432';
const axeSource = readFileSync(join(process.cwd(), 'node_modules/axe-core/axe.min.js'), 'utf8');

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
}

/**
 * Save a full-page screenshot.
 * @param page page to capture
 * @param name file name without extension
 */
async function shot(page: Page, name: string): Promise<void> {
  if (out) await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
}

/**
 * ISO date some days from today in Thailand.
 * @param days offset in days
 * @returns "YYYY-MM-DD"
 */
function day(days: number): string {
  return new Date(Date.now() + 7 * 3600 * 1000 + days * 86_400_000).toISOString().slice(0, 10);
}

/**
 * Wait for an e-mail in the local Mailpit inbox.
 * @param subject text the subject must contain
 * @param to address it must be sent to
 * @returns id of the message, or null after ten seconds
 */
async function mailArrived(subject: string, to: string): Promise<string | null> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await fetch(`${mailpit}/api/v1/messages?limit=40`).catch(() => null);
    const body = response?.ok ? ((await response.json()) as { messages?: { ID: string; Subject: string; To: { Address: string }[] }[] }) : null;
    const hit = body?.messages?.find((message) => message.Subject.includes(subject) && message.To.some((entry) => entry.Address === to));
    if (hit) return hit.ID;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return null;
}

/**
 * Submit the form a button belongs to and wait for the redirect.
 * @param page page with the form
 * @param name visible name of the button
 */
async function submit(page: Page, name: string): Promise<void> {
  // Drop the result of an earlier submit from the address, else the wait below ends at once.
  await page.evaluate(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('ok');
    url.searchParams.delete('error');
    window.history.replaceState(window.history.state, '', url);
  });
  await Promise.all([page.waitForURL(/(ok|error)=/), page.getByRole('button', { name, exact: true }).first().click()]);
}

/**
 * Run one statement on the local database.
 * @param sql statement
 */
function sql(sql: string): void {
  execFileSync('psql', [need('SMOKE_DB'), '-Atc', sql], { stdio: 'ignore' });
}

/**
 * Book the test room as a visitor and stop on the payment page.
 * @param page visitor page
 * @param offset days from today of the check-in
 * @param withTax whether to ask for a tax invoice
 * @returns booking id and token from the address
 */
async function book(page: Page, offset: number, withTax: boolean): Promise<{ id: string; token: string }> {
  await page.goto(`${base}/stay/${need('PUBLIC_SLUG')}/book?room=${need('PUBLIC_ROOM_ID')}&in=${day(offset)}&out=${day(offset + 2)}&units=1&guests=2`);
  await page.fill('#guest_name', 'สโมค ทดสอบ');
  await page.fill('#guest_phone', GUEST_PHONE);
  await page.fill('#guest_email', GUEST_MAIL);
  if (withTax) {
    await page.check('input[name=want_tax]');
    await page.fill('#tax_name', 'บริษัท สโมค จำกัด');
    await page.fill('#tax_id', '1234567890121');
    await page.fill('#tax_branch', 'สำนักงานใหญ่');
    await page.fill('#tax_address', '1 ถนนทดสอบ กรุงเทพฯ 10110');
  }
  await page.check('input[name=accept]');
  await Promise.all([page.waitForURL(/\/stay\/booking\/\d+\?/), page.getByRole('button', { name: 'จองและไปหน้าชำระเงิน' }).click()]);
  const url = new URL(page.url());
  return { id: url.pathname.split('/').pop() ?? '', token: url.searchParams.get('t') ?? '' };
}

/**
 * Run every check.
 */
async function main(): Promise<void> {
  if (!/^http:\/\/(localhost|127\.0\.0\.1):/.test(base)) throw new Error('This test writes data: local address only');
  const slug = need('PUBLIC_SLUG');
  const roomId = need('PUBLIC_ROOM_ID');
  const slip = await sharp({ create: { width: 600, height: 900, channels: 3, background: '#e8f1fa' } }).png().toBuffer();
  const browser: Browser = await chromium.launch({ channel: 'chrome' });
  try {
    const visitorContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
    const guest = await visitorContext.newPage();
    guest.on('dialog', (dialog) => void dialog.accept());
    guest.on('pageerror', (error) => check(`no page error (${error.message})`, false));

    // Closed until PromptPay is set
    await guest.goto(`${base}/`);
    check('a visitor lands on the public search', new URL(guest.url()).pathname === '/stay');
    check('the public pages say that booking is not open yet', await seen(guest, /ยังไม่เปิดรับจอง/));
    await guest.goto(`${base}/bookings`);
    check('member pages still need a sign-in', new URL(guest.url()).pathname === '/login');
    await guest.goto(`${base}/admin/payment`);
    check('the back office still needs a sign-in', new URL(guest.url()).pathname === '/login');

    // Staff set the account
    const staffContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'th-TH' });
    const staff = await staffContext.newPage();
    staff.on('dialog', (dialog) => void dialog.accept());
    staff.on('pageerror', (error) => check(`no page error (${error.message})`, false));
    await staff.goto(`${base}/login`);
    await staff.fill('#email', need('SMOKE_STAFF'));
    await staff.fill('#password', need('DEV_PASSWORD'));
    await Promise.all([staff.waitForURL((url) => !url.pathname.startsWith('/login')), staff.click('button[type=submit]')]);
    await staff.goto(`${base}/admin/payment`);
    check('payment settings start closed', await seen(staff, 'ยังไม่เปิดรับจองบุคคลทั่วไป'));
    await staff.fill('#promptpay_id', '12345');
    await staff.fill('#promptpay_name', 'บริษัท ทดสอบ จำกัด');
    await submit(staff, 'บันทึก');
    check('a wrong PromptPay number is refused', staff.url().includes('error=payment'));
    await staff.fill('#promptpay_id', '081-234-5678');
    await staff.fill('#promptpay_name', 'บริษัท ทดสอบ จำกัด');
    await staff.fill('#pay_minutes', '30');
    await submit(staff, 'บันทึก');
    check('the PromptPay account is saved', staff.url().includes('ok='));
    check('the sample QR is the 1 baht payload', (await staff.locator('img[alt^="QR PromptPay ทดสอบ"]').getAttribute('src')) === (await promptPayQr(PAY_ID, 1)));
    await audit(staff, 'payment settings');
    await shot(staff, 'public-01-settings');

    // Search and hotel page without an account
    await guest.goto(`${base}/stay?in=${day(120)}&out=${day(122)}&guests=2`);
    check('the search lists hotels', (await guest.locator('a[href^="/stay/"]').count()) > 3);
    check('the closed banner is gone', (await guest.getByText(/ยังไม่เปิดรับจอง/).count()) === 0);
    await audit(guest, 'public search');
    await shot(guest, 'public-02-search');
    await guest.goto(`${base}/stay/${slug}?in=${day(120)}&out=${day(122)}&guests=2`);
    check('the hotel page offers the room', (await guest.locator(`form[action="/stay/${slug}/book"] input[name=room][value="${roomId}"]`).count()) === 1);
    await audit(guest, 'public hotel');
    await shot(guest, 'public-03-hotel');

    // Booking form
    await guest.goto(`${base}/stay/${slug}/book?room=${roomId}&in=${day(120)}&out=${day(122)}&units=1&guests=2`);
    await audit(guest, 'public booking form');
    await guest.fill('#guest_name', 'สโมค ทดสอบ');
    await guest.fill('#guest_phone', '021234567');
    await guest.fill('#guest_email', GUEST_MAIL);
    await guest.check('input[name=accept]');
    await submit(guest, 'จองและไปหน้าชำระเงิน');
    check('a land line is refused', decodeURIComponent(guest.url()).includes('error=public/invalid-input'));
    await guest.fill('#guest_name', 'สโมค ทดสอบ');
    await guest.fill('#guest_phone', GUEST_PHONE);
    await guest.fill('#guest_email', GUEST_MAIL);
    await guest.check('input[name=want_tax]');
    check('tax invoice fields open', await guest.locator('#tax_id').isVisible());
    await guest.fill('#tax_name', 'บริษัท สโมค จำกัด');
    await guest.fill('#tax_id', '1234567890123');
    await guest.fill('#tax_address', '1 ถนนทดสอบ');
    await guest.check('input[name=accept]');
    await submit(guest, 'จองและไปหน้าชำระเงิน');
    check('a wrong tax id is refused', decodeURIComponent(guest.url()).includes('error=public/invalid-tax'));
    await shot(guest, 'public-04-form');

    const first = await book(guest, 120, true);
    check('the booking opens its payment page', /^\d+$/.test(first.id) && /^[0-9a-f]{64}$/.test(first.token));
    const amountText = (await guest.locator('section[aria-labelledby=facts] .text-price').innerText()).replace(/[^0-9]/g, '');
    const amount = Number(amountText);
    check('the amount is shown', amount > 0);
    check('the QR holds the PromptPay id and the amount', (await guest.locator('img[alt^="QR PromptPay สำหรับชำระ"]').getAttribute('src')) === (await promptPayQr(PAY_ID, amount)));
    check('the account name is shown', await seen(guest, /บริษัท ทดสอบ จำกัด/));
    check('the masked id is shown', await seen(guest, '081-xxx-5678'));
    check('the full id is not in the page text', !(await guest.locator('body').innerText()).includes(PAY_ID));
    check('the page asks robots to stay away', (await guest.locator('meta[name=robots]').getAttribute('content'))?.includes('noindex') === true);
    check('the page sends no referrer', (await guest.locator('meta[name=referrer]').getAttribute('content')) === 'no-referrer');
    await audit(guest, 'payment page');
    await shot(guest, 'public-05-pay');
    const newMail = await mailArrived('', GUEST_MAIL);
    check('the guest gets an e-mail about the booking', newMail !== null);
    if (newMail) {
      const body = (await (await fetch(`${mailpit}/api/v1/message/${newMail}`)).json()) as { Text: string; HTML: string };
      check('the e-mail links to the public booking page', `${body.Text} ${body.HTML}`.includes(`/stay/booking/${first.id}?t=${first.token}`));
    }

    // Guessing does not work
    const wrong = await guest.request.get(`${base}/stay/booking/${first.id}?t=${'0'.repeat(64)}`);
    check('a wrong token shows nothing', wrong.status() === 404);
    const none = await guest.request.get(`${base}/stay/booking/${first.id}`);
    check('no token shows nothing', none.status() === 404);

    // Slip
    await guest.setInputFiles('#slip', { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') });
    await submit(guest, 'ส่งสลิป');
    check('a file that is no image is refused', guest.url().includes('error=payment/invalid-slip'));
    await guest.setInputFiles('#slip', { name: 'fake.png', mimeType: 'image/png', buffer: Buffer.from('not an image either') });
    await submit(guest, 'ส่งสลิป');
    check('a broken image is refused', guest.url().includes('error=payment/invalid-slip'));
    await guest.setInputFiles('#slip', { name: 'slip.png', mimeType: 'image/png', buffer: slip });
    await submit(guest, 'ส่งสลิป');
    check('the slip is accepted', guest.url().includes('ok=ok/slip-sent') && (await seen(guest, 'ได้รับสลิปแล้ว รอเจ้าหน้าที่ตรวจ')));
    check('no self cancel after the slip', (await guest.getByRole('button', { name: 'ยกเลิกการจองนี้' }).count()) === 0);
    await shot(guest, 'public-06-wait');

    // Staff see it
    const inbox = (await (await staff.request.get(`${base}/api/inbox?for=staff`)).json()) as { items: { title: string; href: string }[] };
    check('the staff bell has the slip', inbox.items.some((item) => item.title.includes('รอตรวจสลิป') && item.href.endsWith(`/admin/bookings/${first.id}`)));
    await staff.goto(`${base}/admin`);
    check('the overview lists the slip to check', await seen(staff, 'รอตรวจสลิป'));
    await staff.goto(`${base}/admin/bookings/${first.id}`);
    check('staff see the slip image', (await staff.locator('img[alt^="สลิปการโอนเงิน"]').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0).catch(() => false)) === true);
    check('staff see the tax invoice data', await seen(staff, /1234567890121/));
    check('the plain confirm button is hidden', (await staff.getByRole('button', { name: 'ยืนยันการจอง', exact: true }).count()) === 0);
    await audit(staff, 'admin booking with payment');
    await shot(staff, 'public-07-admin-slip');
    await staff.fill('#reject-note', 'ยอดไม่ตรง');
    await submit(staff, 'สลิปไม่ผ่าน ให้แนบใหม่');
    check('staff refuse the slip', staff.url().includes('ok=ok/payment-rejected'));
    check('the guest is told by e-mail', (await mailArrived('สลิป', GUEST_MAIL)) !== null);
    await guest.goto(`${base}/stay/booking/${first.id}?t=${first.token}`);
    check('the guest can attach again', (await guest.locator('#slip').count()) === 1 && (await guest.locator('img[alt^="QR PromptPay"]').count()) === 1);
    await guest.setInputFiles('#slip', { name: 'slip.png', mimeType: 'image/png', buffer: slip });
    await submit(guest, 'ส่งสลิป');
    await staff.goto(`${base}/admin/bookings/${first.id}`);
    await submit(staff, 'รับชำระแล้ว ยืนยันการจอง');
    check('staff accept the payment', staff.url().includes('ok=ok/payment-approved') && (await seen(staff, 'ชำระแล้ว')));
    check('the guest gets the confirmation e-mail', (await mailArrived('ยืนยันการจอง', GUEST_MAIL)) !== null);
    await guest.goto(`${base}/stay/booking/${first.id}?t=${first.token}`);
    check('the guest sees the confirmed booking', await seen(guest, 'ชำระเงินแล้ว การจองได้รับการยืนยัน'));
    check('no QR after paying', (await guest.locator('img[alt^="QR PromptPay"]').count()) === 0);
    await shot(guest, 'public-08-done');

    // Cancel by staff after payment: refund
    await staff.fill('#note', 'ลูกค้าขอยกเลิก');
    await submit(staff, 'ยกเลิกการจอง');
    check('a cancelled paid booking waits for a refund', await seen(staff, 'รอคืนเงิน'));
    await staff.goto(`${base}/admin`);
    check('the overview lists the refund', await seen(staff, 'รอคืนเงิน'));
    await staff.goto(`${base}/admin/bookings/${first.id}`);
    await staff.fill('#refund-note', 'โอนคืนแล้ว');
    await submit(staff, 'บันทึกว่าคืนเงินแล้ว');
    check('the refund is recorded', staff.url().includes('ok=ok/refunded') && (await seen(staff, 'คืนเงินแล้ว')));
    await guest.goto(`${base}/stay/booking/${first.id}?t=${first.token}`);
    check('the guest sees the refund', await seen(guest, 'การจองถูกยกเลิก คืนเงินแล้ว'));

    // Lookup and self cancel
    const second = await book(guest, 130, false);
    const code = ((await guest.getByText(/เลขที่จอง \d{8}\/\d+/).first().innerText()).match(/\d{8}\/\d+/) ?? [''])[0];
    await guest.goto(`${base}/stay/find`);
    await audit(guest, 'find booking');
    await guest.fill('#code', code);
    await guest.fill('#contact', '0811111111');
    await submit(guest, 'เปิดการจอง');
    check('a wrong contact finds nothing', guest.url().includes('error=public/not-found'));
    await guest.fill('#code', code);
    await guest.fill('#contact', '089-876-5432');
    await Promise.all([guest.waitForURL(/\/stay\/booking\//), guest.getByRole('button', { name: 'เปิดการจอง' }).click()]);
    check('number and phone open the booking', guest.url().includes(`/stay/booking/${second.id}?t=${second.token}`));
    await guest.goto(`${base}/stay/find`);
    await guest.fill('#code', code);
    await guest.fill('#contact', GUEST_MAIL.toUpperCase());
    await Promise.all([guest.waitForURL(/\/stay\/booking\//), guest.getByRole('button', { name: 'เปิดการจอง' }).click()]);
    check('number and e-mail open the booking', guest.url().includes(`/stay/booking/${second.id}`));
    await submit(guest, 'ยกเลิกการจองนี้');
    check('the guest cancels before paying', guest.url().includes('ok=') && (await guest.locator('#slip').count()) === 0);
    await staff.goto(`${base}/admin/bookings/${second.id}`);
    check('the cancelled booking needs no refund', await seen(staff, 'ยกเลิกก่อนชำระ'));

    // Not paid in time
    const third = await book(guest, 140, false);
    sql(`update public.public_bookings set due_at = now() - interval '1 minute' where booking_id = ${Number(third.id)}`);
    await guest.reload();
    check('an unpaid booking runs out', (await seen(guest, 'หมดเวลาชำระเงิน')) && (await guest.locator('#slip').count()) === 0);
    await shot(guest, 'public-09-expired');
    await staff.goto(`${base}/admin/bookings/${third.id}`);
    check('staff see it as expired', await seen(staff, 'หมดเวลาชำระ'));
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
