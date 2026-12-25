/**
 * Browser smoke test of hotel accounts: staff invite a hotel user, who sets a
 * password from the e-mail, keys cost prices and date blocks, and sees the
 * bookings of the hotel. Staff then see the change under the bell.
 *
 * Local database only. The wrapper removes earlier test rows and passes:
 *   SMOKE_URL, DEV_PASSWORD, SMOKE_STAFF, SMOKE_MEMBER, MAIL_URL, HOTEL_ID,
 *   ROOM_ID, HOTEL_SLUG, OTHER_ROOM_ID, BOOKING_CODE, SMOKE_OUT (optional)
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const out = process.env.SMOKE_OUT ?? '';
const HOTEL_MAIL = 'smoke-hotel@example.test';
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
 * Submit the form a button belongs to and wait for the redirect.
 * @param page page with the form
 * @param name visible name of the button (exact text, or a pattern)
 */
async function submit(page: Page, name: string | RegExp): Promise<void> {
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
 * Open a fresh browser context and sign in.
 * @param browser running browser
 * @param email login e-mail
 * @param width viewport width
 * @returns page after the sign-in redirect
 */
async function signIn(browser: Browser, email: string, width: number): Promise<Page> {
  const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'th-TH' });
  const page = await context.newPage();
  page.on('dialog', (dialog) => void dialog.accept());
  page.on('pageerror', (error) => check(`no page error (${error.message})`, false));
  await page.goto(`${base}/login`);
  await page.fill('#email', email);
  await page.fill('#password', need('DEV_PASSWORD'));
  await Promise.all([page.waitForURL((url) => !url.pathname.startsWith('/login')), page.click('button[type=submit]')]);
  await page.locator('main').first().waitFor({ timeout: 15_000 });
  return page;
}

/**
 * Text of the page body without thousands separators, to look for amounts.
 * @param page page to read
 * @returns visible text
 */
async function body(page: Page): Promise<string> {
  // Pages stream in: wait until the loading placeholder is gone.
  await page.waitForFunction(() => !document.body.innerText.includes('กำลังโหลด'), undefined, { timeout: 15_000 }).catch(() => undefined);
  return (await page.locator('body').innerText()).replace(/,/g, '');
}

/**
 * Find the invitation link in the newest e-mail to an address (local Mailpit).
 * @param to recipient address
 * @returns path and query of the link, or an empty text
 */
async function inviteLink(to: string): Promise<string> {
  const mail = need('MAIL_URL');
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const list = (await (await fetch(`${mail}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)).json()) as { messages?: { ID: string }[] };
    const id = list.messages?.[0]?.ID;
    if (id) {
      const message = (await (await fetch(`${mail}/api/v1/message/${id}`)).json()) as { HTML?: string };
      const found = /href="[^"]*(\/auth\/confirm\?[^"]+)"/.exec(message.HTML ?? '');
      if (found?.[1]) return found[1].replace(/&amp;/g, '&');
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return '';
}

/**
 * Lowest "price from" figure shown for a room on the public hotel page.
 * @param page any page of a context
 * @param slug hotel slug
 * @param from check-in date
 * @param to check-out date
 * @returns page text without thousands separators
 */
async function stayPage(page: Page, slug: string, from: string, to: string): Promise<string> {
  await page.goto(`${base}/stay/${slug}?in=${from}&out=${to}`);
  return body(page);
}

/**
 * Run every check.
 */
async function main(): Promise<void> {
  const hotelId = need('HOTEL_ID');
  const roomId = need('ROOM_ID');
  const slug = need('HOTEL_SLUG');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    // 1. Staff create the account.
    const staff = await signIn(browser, need('SMOKE_STAFF'), 1280);
    await staff.goto(`${base}/admin/hotels/${hotelId}`);
    check('staff see the accounts section', await seen(staff, /บัญชีของโรงแรม \(\d+\)/));
    check('no cost change yet', await seen(staff, 'โรงแรมยังไม่เคยแก้ราคาทุนเอง'));
    await staff.fill('#account-email', need('SMOKE_MEMBER'));
    await staff.fill('#account-name', 'ซ้ำ');
    await submit(staff, 'เพิ่มและส่งคำเชิญ');
    check('an address of a member is refused', decodeURIComponent(staff.url()).includes('error=hotel-user/email-taken') && (await seen(staff, /อีเมลนี้/)));
    await staff.fill('#account-email', HOTEL_MAIL);
    await staff.fill('#account-name', 'ฟรอนต์ ทดสอบ');
    await submit(staff, 'เพิ่มและส่งคำเชิญ');
    check('the account is added and invited', decodeURIComponent(staff.url()).includes('ok=ok/invited'));
    check('the account is listed with a resend button', (await seen(staff, HOTEL_MAIL)) && (await staff.getByRole('button', { name: `ส่งลิงก์ตั้งรหัสผ่าน ถึง ${HOTEL_MAIL}` }).count()) === 1);
    await audit(staff, 'admin hotel page with accounts');
    await shot(staff, 'hotel-admin-accounts');

    // 2. The hotel user sets a password from the e-mail.
    const link = await inviteLink(HOTEL_MAIL);
    check('the invitation e-mail arrives', link !== '');
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'th-TH' });
    const hotel = await context.newPage();
    hotel.on('dialog', (dialog) => void dialog.accept());
    hotel.on('pageerror', (error) => check(`no page error (${error.message})`, false));
    await hotel.goto(base + link);
    check('the link opens the set-password page', new URL(hotel.url()).pathname === '/auth/set-password');
    await hotel.fill('#password', need('DEV_PASSWORD'));
    await hotel.fill('#confirm', need('DEV_PASSWORD'));
    await Promise.all([hotel.waitForURL((url) => url.pathname.startsWith('/hotel')), hotel.click('button[type=submit]')]);
    check('after the password the hotel area opens', new URL(hotel.url()).pathname === '/hotel' && (await seen(hotel, 'ห้องและราคาทุน')));
    check('rooms without a cost are pointed out', await seen(hotel, /ห้องที่เปิดขายแต่ยังไม่ได้กรอกราคาทุน/));
    await audit(hotel, 'hotel home');
    await shot(hotel, 'hotel-home');

    // 3. Other areas are closed.
    await hotel.goto(`${base}/admin`);
    check('the hotel cannot open the back office', new URL(hotel.url()).pathname.startsWith('/hotel'));
    await hotel.goto(`${base}/admin/pricing`);
    check('the hotel cannot open the pricing page', new URL(hotel.url()).pathname.startsWith('/hotel'));
    await hotel.goto(`${base}/`);
    check('the member home sends the hotel to its area', new URL(hotel.url()).pathname.startsWith('/hotel'));
    const other = await hotel.goto(`${base}/hotel/rooms/${need('OTHER_ROOM_ID')}`);
    check('a room of another hotel is not found', other?.status() === 404);
    await hotel.goto(`${base}/account`);
    check('the account page works for a hotel', (await seen(hotel, 'ฟรอนต์ ทดสอบ')) && (await hotel.locator('a[href="/hotel"]').count()) > 0);

    // 4. Default cost: the selling price follows at once.
    const from = day(40);
    const to = day(41);
    const before = await stayPage(hotel, slug, from, to);
    check('before: the public page does not show 1234', !before.includes('1234'));
    await hotel.goto(`${base}/hotel/rooms/${roomId}`);
    for (const key of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) await hotel.fill(`#cost_${key}`, '1234');
    await submit(hotel, 'บันทึกราคาทุนปกติ');
    check('the default cost is saved', decodeURIComponent(hotel.url()).includes('ok=ok/saved'));
    check('the form shows the saved cost', (await hotel.inputValue('#cost_mon')) === '1234');
    check('the public price follows at once (markup 0%)', (await stayPage(hotel, slug, from, to)).includes('1234'));

    // 5. Dated cost.
    await hotel.goto(`${base}/hotel/rooms/${roomId}`);
    await hotel.fill('#valid_from', day(39));
    await hotel.fill('#valid_to', day(42));
    for (const key of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) await hotel.fill(`#dated_${key}`, '2345');
    await submit(hotel, 'เพิ่มราคาทุนตามช่วงวัน');
    check('the dated cost is saved', decodeURIComponent(hotel.url()).includes('ok=ok/saved') && (await seen(hotel, /ราคาทุนตามช่วงวัน \(1\)/)));
    check('the public price follows the dated cost', (await stayPage(hotel, slug, from, to)).includes('2345'));
    await hotel.goto(`${base}/hotel/rooms/${roomId}`);
    await hotel.fill('#valid_from', day(42));
    await hotel.fill('#valid_to', day(45));
    for (const key of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) await hotel.fill(`#dated_${key}`, '3456');
    await submit(hotel, 'เพิ่มราคาทุนตามช่วงวัน');
    check('an overlapping range is refused with a message', decodeURIComponent(hotel.url()).includes('error=cost/overlap') && (await seen(hotel, /ซ้อน/)));
    await audit(hotel, 'hotel room page');
    await shot(hotel, 'hotel-room');
    await submit(hotel, /^ลบ/);
    check('the dated cost is removed', decodeURIComponent(hotel.url()).includes('ok=ok/deleted') && (await seen(hotel, /ราคาทุนตามช่วงวัน \(0\)/)));
    check('the public price is back on the default cost', (await stayPage(hotel, slug, from, to)).includes('1234'));

    // 6. Date block.
    await hotel.goto(`${base}/hotel/rooms/${roomId}`);
    const units = await hotel.inputValue('#block-units');
    await hotel.fill('#block-from', from);
    await hotel.fill('#block-to', from);
    await hotel.fill('#block-note', 'ซ่อมห้อง smoke');
    await submit(hotel, 'ปิดห้องช่วงนี้');
    check(`the block is saved (${units} units)`, decodeURIComponent(hotel.url()).includes('ok=ok/saved') && (await seen(hotel, 'ซ่อมห้อง smoke')));
    const full = (text: string): number => text.split('ห้องเต็มในช่วงวันที่เลือก').length - 1;
    check('the blocked night shows as full on the public page', full(await stayPage(hotel, slug, from, to)) === full(before) + 1);
    await hotel.goto(`${base}/hotel/rooms/${roomId}`);
    await submit(hotel, /^ลบ ช่วงปิด/);
    check('the block is removed', decodeURIComponent(hotel.url()).includes('ok=ok/deleted'));
    check('the night is for sale again', full(await stayPage(hotel, slug, from, to)) === full(before));

    // 7. Bookings of the hotel.
    await hotel.goto(`${base}/hotel/bookings`);
    const list = await body(hotel);
    check('the hotel sees its confirmed booking', list.includes(need('BOOKING_CODE')) && list.includes('Smoke Guest'));
    check('the hotel sees the cost it is owed, not the selling price', list.includes('1400') && !list.includes('1998'));
    check('a pending booking is not listed', !list.includes('Smoke Pending'));
    await audit(hotel, 'hotel bookings');
    await shot(hotel, 'hotel-bookings');
    await hotel.goto(`${base}/hotel/bookings?view=past`);
    check('the past view opens', await seen(hotel, /ไม่มีการจองในช่วง 90 วันที่ผ่านมา|เลขที่จอง/));

    // 8. Phone layout.
    const phoneContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH', storageState: await context.storageState() });
    const phone = await phoneContext.newPage();
    await phone.goto(`${base}/hotel/rooms/${roomId}`);
    await phone.locator('main').first().waitFor();
    check('phone: no sideways scroll', await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await audit(phone, 'hotel room page on a phone');
    await shot(phone, 'hotel-room-phone');
    await phone.goto(`${base}/hotel/bookings`);
    await phone.locator('main').first().waitFor();
    check('phone bookings: no sideways scroll', await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

    // 9. Staff: bell and history.
    const inbox = (await (await staff.request.get(`${base}/api/inbox?for=staff`)).json()) as { items?: { title: string; href: string }[] };
    const notices = (inbox.items ?? []).filter((item) => item.href === `/admin/hotels/${hotelId}#cost-changes`);
    check('the staff bell has one notice for the burst of changes', notices.length === 1 && (notices[0]?.title ?? '').includes('ราคาทุน'));
    await staff.goto(`${base}/admin/hotels/${hotelId}`);
    const history = await body(staff);
    check('staff see the history: new, dated, removed', history.includes('1234') && history.includes('2345') && history.includes('ฟรอนต์ ทดสอบ'));
    await shot(staff, 'hotel-admin-history');

    // 10. Switching the account off closes the area.
    await submit(staff, `ปิดใช้งาน ${HOTEL_MAIL}`);
    check('staff switch the account off', decodeURIComponent(staff.url()).includes('ok=ok/saved') && (await seen(staff, 'เปิดใช้งาน')));
    await hotel.goto(`${base}/hotel`);
    check('a switched-off account is sent away', !new URL(hotel.url()).pathname.startsWith('/hotel'));
    await submit(staff, `เปิดใช้งาน ${HOTEL_MAIL}`);
    await hotel.goto(`${base}/hotel`);
    check('switched on again, the area opens', new URL(hotel.url()).pathname === '/hotel');
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
