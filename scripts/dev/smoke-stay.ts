/**
 * Browser smoke test of the stay features: own check-in / check-out with the
 * device position and an optional photo, cancelling single nights, the sales
 * position with travel windows, and date blocks of a room.
 *
 * Local database only. The wrapper prepares three bookings of the test
 * member and passes their ids:
 *   SMOKE_URL, DEV_PASSWORD, SMOKE_MEMBER, SMOKE_ADMIN, SMOKE_STAFF,
 *   STAY_A (confirmed, three nights from yesterday), STAY_B (confirmed, one
 *   night from today), STAY_C (pending, four nights in the future),
 *   STAY_MEMBER_ID, STAY_HOTEL_ID, STAY_ROOM_ID, STAY_HOTEL_SLUG, SMOKE_OUT (optional)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright-core';
import sharp from 'sharp';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const out = process.env.SMOKE_OUT ?? '';
const password = process.env.DEV_PASSWORD ?? '';
const results: string[] = [];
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
  results.push(`${condition ? 'PASS' : 'FAIL'} ${name}`);
  console.log(results[results.length - 1]);
  if (!condition) process.exitCode = 1;
}

/**
 * Open a fresh browser context and sign in.
 * @param browser running browser
 * @param email login e-mail
 * @param options extra context options (position, permissions)
 * @returns page after the sign-in redirect
 */
async function signIn(browser: Browser, email: string, options: BrowserContextOptions = {}): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH', ...options });
  const page = await context.newPage();
  page.on('dialog', (dialog) => void dialog.accept());
  page.on('pageerror', (error) => check(`no page error (${error.message})`, false));
  await page.goto(`${base}/login`);
  await page.fill('#email', email);
  await page.fill('#password', password);
  await Promise.all([page.waitForURL((url) => !url.pathname.startsWith('/login')), page.click('button[type=submit]')]);
  await page.locator('main').first().waitFor({ timeout: 15_000 });
  return page;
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
 * Run every flow.
 */
async function main(): Promise<void> {
  if (!password) throw new Error('Set DEV_PASSWORD');
  if (!/^http:\/\/(localhost|127\.0\.0\.1):/.test(base)) throw new Error('This test writes data: local URL only');
  if (out) mkdirSync(out, { recursive: true });
  const [stayA, stayB, stayC] = [need('STAY_A'), need('STAY_B'), need('STAY_C')];
  const memberId = need('STAY_MEMBER_ID');
  const photo = await sharp({ create: { width: 320, height: 240, channels: 3, background: { r: 120, g: 170, b: 220 } } }).jpeg().toBuffer();
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    // --- Check-in with a position, from the home page card -------------------
    const located = await signIn(browser, need('SMOKE_MEMBER'), { geolocation: { latitude: 13.7563, longitude: 100.5018 }, permissions: ['geolocation'] });
    check('home shows the stay of today', await seen(located, 'คุณมีที่พักวันนี้'));
    await shot(located, 'stay-home-card');
    await audit(located, 'home with stay card');
    await located.goto(`${base}/bookings/${stayA}`);
    check('booking page offers check-in', await seen(located, 'ถึงที่พักแล้ว กดเช็คอิน'));
    await shot(located, 'stay-check-in');
    await audit(located, 'booking with check-in');
    await Promise.all([located.waitForURL(/ok=ok%2Fchecked-in|ok=ok\/checked-in/), located.getByRole('button', { name: 'เช็คอินตอนนี้' }).click()]);
    check('check-in with a position succeeds', (await seen(located, 'เช็คอินแล้ว ขอให้พักผ่อนอย่างมีความสุข')) && (await seen(located, 'เช็คอินเมื่อ')));

    // --- Early check-out gives nights back ----------------------------------
    check('booking page offers check-out with nights to give back', await seen(located, /ออกก่อนกำหนด: คืน \d คืนที่เหลือ/));
    await shot(located, 'stay-check-out');
    await Promise.all([located.waitForURL(/checked-out/), located.getByRole('button', { name: 'เช็คเอาท์ตอนนี้' }).click()]);
    check('early check-out succeeds', (await seen(located, 'เช็คเอาท์แล้ว ขอบคุณที่ใช้บริการ')) && (await seen(located, 'เช็คเอาท์เมื่อ')));
    check('early check-out keeps one night and its price', (await seen(located, '1 ห้อง × 1 คืน')) && (await located.getByText('ออกก่อนกำหนด คืน 2 คืน').count()) > 0);
    await shot(located, 'stay-checked-out');

    // --- Check-in without a position, with a photo ---------------------------
    const blind = await signIn(browser, need('SMOKE_MEMBER'));
    await blind.context().grantPermissions([]);
    await blind.goto(`${base}/bookings/${stayB}`);
    await blind.locator('input[type=file]').setInputFiles({ name: 'room.jpg', mimeType: 'image/jpeg', buffer: photo });
    await blind.getByRole('button', { name: 'เช็คอินตอนนี้' }).click();
    check('without a position the guest is told and may go on', await seen(blind, 'อ่านพิกัดไม่ได้'));
    await shot(blind, 'stay-no-position');
    await Promise.all([blind.waitForURL(/checked-in/), blind.getByRole('button', { name: 'เช็คอินโดยไม่มีพิกัด' }).click()]);
    check('check-in without a position succeeds', await seen(blind, 'เช็คอินแล้ว ขอให้พักผ่อนอย่างมีความสุข'));

    // --- Cancel single nights -------------------------------------------------
    await located.goto(`${base}/bookings/${stayC}`);
    check('booking page lists the nights', (await located.locator('#nights input[type=checkbox]').count()) === 4);
    await shot(located, 'stay-nights');
    await audit(located, 'booking with nights');
    await located.locator('#nights input[type=checkbox]').nth(1).check();
    await Promise.all([located.waitForURL(/error=/), located.getByRole('button', { name: 'ยกเลิกคืนที่เลือก' }).click()]);
    check('a middle night alone is refused with a clear reason', await seen(located, 'คืนที่เหลือต้องต่อเนื่องกัน'));
    await located.locator('#nights input[type=checkbox]').nth(3).check();
    await Promise.all([located.waitForURL(/nights-cancelled/), located.getByRole('button', { name: 'ยกเลิกคืนที่เลือก' }).click()]);
    check('the last night can be cancelled', (await seen(located, 'ยกเลิกคืนที่เลือกแล้ว')) && (await seen(located, '1 ห้อง × 3 คืน')));
    check('the page shows three nights left', (await located.locator('#nights input[type=checkbox]').count()) === 3);

    // --- Company admin: sales position, limits and a travel window ------------
    const admin = await signIn(browser, need('SMOKE_ADMIN'), { viewport: { width: 1280, height: 900 } });
    await admin.goto(`${base}/team/members/${memberId}`);
    await admin.locator('#position').waitFor({ timeout: 15_000 });
    await audit(admin, 'member form with limits and windows');
    await admin.selectOption('#position', 'sales');
    await admin.fill('#per_night_limit', '5000');
    await admin.fill('#per_month_limit', '60000');
    await Promise.all([admin.waitForURL(/\/team\?/), admin.getByRole('button', { name: 'บันทึก', exact: true }).click()]);
    check('company admin sets the sales position and limits', (await seen(admin, 'บันทึกแล้ว')) && (await admin.getByText('เซล', { exact: true }).count()) > 0);
    await admin.goto(`${base}/team/members/${memberId}`);
    await admin.fill('#window-from', day(200));
    await admin.fill('#window-to', day(214));
    await admin.fill('#window-note', 'ทริปทดสอบ');
    await Promise.all([admin.waitForURL(/ok=/), admin.getByRole('button', { name: 'เพิ่มช่วงวันเดินทาง' }).click()]);
    check('company admin adds a travel window', (await seen(admin, 'ทริปทดสอบ')) && (await seen(admin, 'จองได้เฉพาะคืนที่อยู่ในช่วงด้านล่าง')));
    await shot(admin, 'stay-member-form');

    await located.goto(`${base}/`);
    check('the sales member sees the approved windows', (await seen(located, 'ช่วงวันเดินทางที่บริษัทอนุมัติให้คุณจอง')) && (await seen(located, 'ทริปทดสอบ')));
    await shot(located, 'stay-sales-home');
    const slug = need('STAY_HOTEL_SLUG');
    const room = need('STAY_ROOM_ID');
    /**
     * Send the booking form for a stay.
     * @param from first night offset in days
     * @returns the URL reached
     */
    const tryBook = async (from: number): Promise<string> => {
      await located.goto(`${base}/hotels/${slug}/book?room=${room}&in=${day(from)}&out=${day(from + 1)}&units=1`);
      await located.fill('#guest_phone', '0812345678');
      await Promise.all([located.waitForURL(/\/bookings\/\d+|error=/), located.getByRole('button', { name: 'ส่งคำขอจอง' }).click()]);
      return located.url();
    };
    check('a sales member cannot book outside the window', /outside-travel-window/.test(await tryBook(120)) && (await seen(located, 'นอกช่วงวันเดินทางที่บริษัทกำหนด')));
    const inside = await tryBook(205);
    check('a sales member can book inside the window', /\/bookings\/\d+/.test(inside));

    // Put the member back as before.
    await admin.goto(`${base}/team/members/${memberId}`);
    await Promise.all([admin.waitForURL(/ok=/), admin.getByRole('button', { name: /^ลบ/ }).first().click()]);
    check('company admin deletes the travel window', (await seen(admin, 'ลบแล้ว')) && (await admin.getByText('ทริปทดสอบ').count()) === 0);
    await admin.selectOption('#position', 'staff');
    await admin.fill('#per_night_limit', '');
    await admin.fill('#per_month_limit', '');
    await Promise.all([admin.waitForURL(/\/team\?/), admin.getByRole('button', { name: 'บันทึก', exact: true }).click()]);

    // --- Staff: stay details, and date blocks of a room ------------------------
    const staff = await signIn(browser, need('SMOKE_STAFF'), { viewport: { width: 1280, height: 900 } });
    await staff.goto(`${base}/admin/bookings/${stayA}`);
    check('staff see the check-in and check-out positions with map links', (await seen(staff, 'พิกัดเช็คอิน')) && (await staff.getByText('พิกัดเช็คเอาท์').count()) === 1 && (await staff.getByRole('link', { name: /13\.75630, 100\.50180/ }).count()) === 2);
    await shot(staff, 'stay-admin-booking');
    await staff.goto(`${base}/admin/bookings/${stayB}`);
    check('staff see a missing position and the photo link', (await seen(staff, 'ไม่มีพิกัด')) && (await staff.getByRole('link', { name: 'ดูรูป' }).count()) === 1);
    const photoLink = await staff.getByRole('link', { name: 'ดูรูป' }).getAttribute('href');
    const photoResponse = photoLink ? await staff.request.get(photoLink) : null;
    check('the photo opens through a signed link', photoResponse?.ok() === true && (photoResponse.headers()['content-type'] ?? '').includes('image/webp'));
    await Promise.all([staff.waitForURL(/ok=/), staff.getByRole('button', { name: 'เช็คเอาท์แล้ว' }).click()]);
    check('staff can check a guest out', (await seen(staff, 'เปลี่ยนสถานะแล้ว')) && (await staff.getByText('เช็คเอาท์แล้ว').count()) > 0);
    await audit(staff, 'admin booking with stay details');

    await staff.goto(`${base}/admin/hotels/${need('STAY_HOTEL_ID')}/rooms/${room}`);
    await staff.locator('#blocks').waitFor({ timeout: 15_000 });
    const before = await staff.locator('#blocks tbody tr').count();
    await staff.fill('#block-from', day(300));
    await staff.fill('#block-to', day(302));
    await staff.fill('#block-units', '1');
    await staff.fill('#block-note', 'ปิดทดสอบ');
    await Promise.all([staff.waitForURL(/ok=/), staff.getByRole('button', { name: 'ปิดห้องช่วงนี้' }).click()]);
    check('staff can block a room for a range of nights', (await seen(staff, 'ปิดทดสอบ')) && (await staff.locator('#blocks tbody tr').count()) === before + 1);
    await shot(staff, 'stay-room-blocks');
    await audit(staff, 'room page with blocks');
    await Promise.all([staff.waitForURL(/ok=/), staff.locator('#blocks tr', { hasText: 'ปิดทดสอบ' }).getByRole('button').click()]);
    check('staff can remove a block', (await seen(staff, 'ลบแล้ว')) && (await staff.locator('#blocks tbody tr').count()) === before);
    await staff.goto(`${base}/admin/bookings?tab=checked_out`);
    check('the queue has a checked-out tab with rows', (await staff.locator('tbody tr').count()) > 0);
  } finally {
    await browser.close();
    if (out) writeFileSync(join(out, 'results-stay.txt'), `${results.join('\n')}\n`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
