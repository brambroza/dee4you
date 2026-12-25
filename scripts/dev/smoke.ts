/**
 * Local smoke test: drives the running app in Chrome through the main flows
 * of the three roles and saves screenshots. Needs the local Supabase stack,
 * the dev sign-ins of seed-users.ts and the app on SMOKE_URL.
 *
 *   SMOKE_URL  SMOKE_OUT  DEV_PASSWORD  SMOKE_MEMBER  SMOKE_ADMIN  SMOKE_STAFF
 *   SMOKE_GALLERY (slug of a hotel with more than five photos)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';

const base = process.env.SMOKE_URL ?? 'http://localhost:3100';
const out = process.env.SMOKE_OUT ?? '';
const password = process.env.DEV_PASSWORD ?? '';
const results: string[] = [];
const mailpit = process.env.SMOKE_MAILPIT ?? 'http://127.0.0.1:55324';
const axeSource = readFileSync(join(process.cwd(), 'node_modules/axe-core/axe.min.js'), 'utf8');

/**
 * Record one check and fail loudly when it does not hold.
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
 * @param mobile whether to use a phone-sized viewport
 * @param remember whether to tick "remember me"
 * @returns page after the sign-in redirect
 */
async function signIn(browser: Browser, email: string, mobile = false, remember = false): Promise<Page> {
  const context = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 }, locale: 'th-TH' });
  const page = await context.newPage();
  page.on('dialog', (dialog) => void dialog.accept());
  page.on('pageerror', (error) => check(`no page error (${error.message})`, false));
  await page.goto(`${base}/login`);
  await page.fill('#email', email);
  await page.fill('#password', password);
  if (remember) await page.check('input[name=remember]');
  await Promise.all([page.waitForURL((url) => !url.pathname.startsWith('/login')), page.click('button[type=submit]')]);
  await page.locator('main').first().waitFor({ timeout: 15_000 });
  return page;
}

/**
 * Wait until a text is on the page. Pages stream in after a navigation, so a
 * plain count right after a redirect can run before the content arrives.
 * @param page page to look at
 * @param text text to wait for
 * @returns whether the text appeared in time
 */
async function seen(page: Page, text: string): Promise<boolean> {
  return page.getByText(text).first().waitFor({ timeout: 10_000 }).then(() => true, () => false);
}

/**
 * Run the axe accessibility rules (WCAG 2 A and AA) on the current page and
 * record a check that fails on serious or critical findings.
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
 * Tell whether the Supabase session cookie of a page outlives the browser.
 * @param page signed-in page
 * @returns true when the cookie has an expiry date
 */
async function sessionPersists(page: Page): Promise<boolean> {
  const cookies = await page.context().cookies();
  const session = cookies.find((cookie) => cookie.name.startsWith('sb-') && cookie.name.includes('auth-token'));
  return session !== undefined && session.expires > 0;
}

/**
 * Wait for a notification e-mail in the local Mailpit inbox.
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
 * Save a full-page screenshot.
 * @param page page to capture
 * @param name file name without extension
 */
async function shot(page: Page, name: string): Promise<void> {
  if (!out) return;
  // Scroll through the page so lazy images load before the capture.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
    // Lazy images inside a closed <details> never load, so do not wait for them forever.
    await Promise.race([
      Promise.all(
        [...document.images].filter((img) => !img.complete).map((img) => new Promise((resolve) => { img.onload = resolve; img.onerror = resolve; })),
      ),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
  });
  await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
}

/**
 * Find a bookable room from the search results and send a booking.
 * @param page signed-in member page
 * @returns path of the new booking, or null when nothing was bookable
 */
async function book(page: Page): Promise<string | null> {
  // The test member keeps bookings from earlier runs, so a random stay can
  // clash with one of them: try a few different dates.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const offset = 40 + Math.floor(Math.random() * 1500);
    const start = new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
    const end = new Date(Date.now() + (offset + 1) * 86_400_000).toISOString().slice(0, 10);
    await page.goto(`${base}/?quota=1&in=${start}&out=${end}`);
    await page.locator('ul h2 a').first().waitFor({ timeout: 15_000 });
    const links = await page.locator('ul h2 a').evaluateAll((nodes) => nodes.map((node) => (node as HTMLAnchorElement).getAttribute('href') ?? ''));
    for (const href of links) {
      await page.goto(base + href);
      await page.locator('h2#rooms').waitFor({ timeout: 15_000 });
      const button = page.getByRole('button', { name: 'จองห้องนี้' }).first();
      if ((await button.count()) === 0) continue;
      await shot(page, 'member-hotel');
      await Promise.all([page.waitForURL(/\/book\?/), button.click()]);
      await shot(page, 'member-book');
      await page.fill('#guest_phone', '0812345678');
      await Promise.all([page.waitForURL(/\/bookings\/\d+|error=/), page.getByRole('button', { name: 'ส่งคำขอจอง' }).click()]);
      if (!/\/bookings\/\d+/.test(page.url())) break;
      await page.getByRole('heading', { name: 'รายละเอียดการจอง' }).waitFor({ timeout: 15_000 });
      return new URL(page.url()).pathname;
    }
  }
  return null;
}

/**
 * Run every flow.
 */
async function main(): Promise<void> {
  if (!password) throw new Error('Set DEV_PASSWORD');
  if (out) mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    // Not signed in: every page leads to the login form.
    const anon = await browser.newPage();
    await anon.goto(`${base}/admin/bookings`);
    check('anonymous is sent to /login', new URL(anon.url()).pathname === '/login');
    await shot(anon, 'login');
    check('login offers to remember the sign-in', (await anon.locator('input[name=remember]').count()) === 1);
    await audit(anon, 'login');

    // Member: search, book, cancel.
    const member = await signIn(browser, process.env.SMOKE_MEMBER ?? '');
    check('member lands on search', new URL(member.url()).pathname === '/');
    check('without "remember" the session ends with the browser', !(await sessionPersists(member)));
    check('search counts hotels with free rooms', await seen(member, 'ที่พักที่มีห้องว่าง'));
    await audit(member, 'search');
    check('search shows hotels', (await member.locator('ul h2 a').count()) > 0);
    await shot(member, 'member-search');
    check('search shows photos', (await member.locator('li img').first().evaluate((img) => (img as HTMLImageElement).naturalWidth)) > 0);
    const first = await book(member);
    check('member can book', first !== null && await seen(member, 'ส่งคำขอจองแล้ว'));
    await shot(member, 'member-booking');
    const code = ((await member.locator('.card .num').first().textContent()) ?? '').trim();
    check('staff get an e-mail about the new booking', code !== '' && (await mailArrived(`มีการจองใหม่ ${code}`)));
    check('booking page offers printing', (await member.getByRole('button', { name: 'พิมพ์ใบจอง' }).count()) === 1);
    await audit(member, 'booking detail');
    await member.emulateMedia({ media: 'print' });
    check('printed booking hides the navigation', !(await member.locator('header').first().isVisible()) && (await member.getByText('ใบจองห้องพัก').isVisible()));
    await shot(member, 'member-booking-print');
    await member.emulateMedia({ media: 'screen' });
    check('booking shows the hotel map link', (await member.getByRole('link', { name: 'เปิดใน Google Maps' }).count()) > 0);
    await Promise.all([member.waitForURL(/ok=ok%2Fcancelled|ok=ok\/cancelled/), member.getByRole('button', { name: 'ยกเลิกการจองนี้' }).click()]);
    check('member can cancel', await seen(member, 'ยกเลิกการจองแล้ว'));
    const second = await book(member);
    check('member can book again after cancelling', second !== null);
    // A third request stays pending, so the staff queue below is never empty.
    check('member can book a third time', (await book(member)) !== null);
    await member.goto(`${base}/bookings`);
    check('booking list shows rows', (await member.locator('tbody tr').count()) > 0);
    await shot(member, 'member-bookings');
    await audit(member, 'bookings');
    const ownCsv = await member.request.get(`${base}/bookings/export`);
    const ownText = await ownCsv.text();
    check('member can export own bookings as CSV', ownCsv.ok() && (ownCsv.headers()['content-type'] ?? '').includes('text/csv') && ownText.includes('เลขที่จอง') && ownText.split('\r\n').length > 2);
    const staffCsv = await member.request.get(`${base}/admin/bookings/export?tab=all`);
    check('member cannot export the back office list', !(staffCsv.headers()['content-type'] ?? '').includes('text/csv'));
    await member.goto(`${base}/?full=1`);
    await member.locator('ul h2 a').first().waitFor({ timeout: 15_000 });
    check('search can include full hotels', !(await member.getByText('ที่พักที่มีห้องว่าง').count()));
    await member.goto(`${base}/account`);
    await member.fill('#current', 'wrong-password-for-smoke');
    await member.fill('#password', 'another-password-1');
    await member.fill('#confirm', 'another-password-1');
    await member.getByRole('button', { name: 'เปลี่ยนรหัสผ่าน' }).click();
    check('password change needs the current password', await seen(member, 'รหัสผ่านปัจจุบันไม่ถูกต้อง'));
    await shot(member, 'account');
    await audit(member, 'account');
    // Photo gallery of a hotel.
    await member.goto(`${base}/hotels/${process.env.SMOKE_GALLERY ?? ''}`);
    await member.locator('h2#rooms').waitFor({ timeout: 15_000 });
    check('hotel page offers the full gallery', (await member.getByText(/ดูรูปทั้งหมด/).count()) > 0);
    await audit(member, 'hotel');
    await member.getByText(/ดูรูปทั้งหมด/).first().click();
    await shot(member, 'member-gallery');
    await member.goto(`${base}/team`);
    await member.waitForURL((url) => url.pathname === '/', { timeout: 10_000 }).catch(() => undefined);
    check('member cannot open /team', new URL(member.url()).pathname === '/');
    await member.goto(`${base}/admin/bookings`);
    await member.waitForURL((url) => url.pathname === '/', { timeout: 10_000 }).catch(() => undefined);
    check('member cannot open /admin', new URL(member.url()).pathname === '/');

    // Phone-sized views.
    const phone = await signIn(browser, process.env.SMOKE_MEMBER ?? '', true, true);
    check('with "remember" the session outlives the browser', await sessionPersists(phone));
    check('mobile header links to the account page', await phone.locator('header a[href="/account"]').isVisible());
    await shot(phone, 'mobile-search');
    check('mobile has no sideways scroll', await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await phone.goto(`${base}/bookings`);
    await shot(phone, 'mobile-bookings');
    check('mobile bookings has no sideways scroll', await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

    // Company admin: groups and members.
    const admin = await signIn(browser, process.env.SMOKE_ADMIN ?? '');
    await admin.goto(`${base}/team`);
    check('company admin sees groups', (await admin.locator('main li h2').count()) > 0);
    await shot(admin, 'team-groups');
    await admin.getByRole('link', { name: 'แก้ไข' }).first().click();
    await admin.waitForURL(/\/team\/groups\/\d+/);
    await shot(admin, 'team-group-edit');
    await Promise.all([admin.waitForURL(/\/team\?ok=/), admin.getByRole('button', { name: 'บันทึกกลุ่ม' }).click()]);
    check('company admin can save a group', await seen(admin, 'บันทึกแล้ว'));
    await admin.goto(`${base}/team?tab=members`);
    check('company admin sees quota used per person', await seen(admin, 'ใช้เดือนนี้ / วงเงิน'));
    await shot(admin, 'team-members');
    await audit(admin, 'team members');
    const companyCsv = await admin.request.get(`${base}/bookings/export?scope=company`);
    check('company admin can export company bookings', companyCsv.ok() && (await companyCsv.text()).split('\r\n').length > 2);
    await admin.goto(`${base}/bookings?scope=company`);
    check('company admin sees company bookings', (await admin.locator('tbody tr').count()) > 0);

    // Staff: confirm and check in the booking made above, then hotels and companies.
    const staff = await signIn(browser, process.env.SMOKE_STAFF ?? '');
    await staff.waitForURL(/\/admin\/bookings/, { timeout: 10_000 }).catch(() => undefined);
    check('staff lands on the back office', new URL(staff.url()).pathname === '/admin/bookings');
    await shot(staff, 'admin-bookings');
    await audit(staff, 'admin bookings');
    await staff.goto(`${base}/admin`);
    check('staff see the overview', (await seen(staff, 'การจองเดือนนี้ แยกตามบริษัท')) && (await staff.getByText('รอยืนยัน').count()) > 0);
    await shot(staff, 'admin-overview');
    await audit(staff, 'admin overview');
    const csv = await staff.request.get(`${base}/admin/bookings/export?tab=pending`);
    const csvText = await csv.text();
    check('staff can export bookings as CSV', csv.ok() && (csv.headers()['content-type'] ?? '').includes('text/csv') && csvText.charCodeAt(0) === 0xfeff && csvText.includes('ยอดที่คิด'));
    if (second) {
      await staff.goto(`${base}/admin${second}`);
      await shot(staff, 'admin-booking');
      await Promise.all([staff.waitForURL(/ok=/), staff.getByRole('button', { name: 'ยืนยันการจอง' }).first().click()]);
      check('staff can confirm', await seen(staff, 'ยืนยันแล้ว'));
      check('the member gets an e-mail about the confirmation', await mailArrived('ยืนยันการจอง'));
      await staff.getByRole('button', { name: 'เช็คอินแล้ว' }).click();
      const checkOut = staff.getByRole('button', { name: 'เช็คเอาท์แล้ว' });
      check('staff can check in', await checkOut.waitFor({ timeout: 10_000 }).then(() => true, () => false));
      await checkOut.click();
      const closed = await staff.getByText('การจองนี้ปิดแล้ว').waitFor({ timeout: 10_000 }).then(() => true, () => false);
      check('staff can check out, which closes the booking', closed);
      await shot(staff, 'admin-booking-done');
    }
    // Queue: confirm straight from the list.
    await staff.goto(`${base}/admin/bookings?tab=pending&from=2000-01-01`);
    const waiting = await staff.locator('tbody tr').count();
    await staff.locator('tbody').getByRole('button').first().click();
    check('staff can confirm from the queue', await seen(staff, 'เปลี่ยนสถานะแล้ว'));
    check('the queue keeps its filters after confirming', new URL(staff.url()).searchParams.get('from') === '2000-01-01');
    check('queue is one shorter', (await staff.locator('tbody tr').count()) === waiting - 1 || waiting === 25);
    const day = new Date(Date.now() + 400 * 86_400_000).toISOString().slice(0, 10);
    await staff.goto(`${base}/admin/bookings?tab=all&from=${day}&to=${day}&hotel=zzzz`);
    check('queue filters by hotel and check-in date', await seen(staff, 'ไม่มีรายการจอง'));
    await staff.goto(`${base}/admin/bookings?tab=all`);
    await staff.locator('tbody tr').first().waitFor({ timeout: 15_000 });
    await shot(staff, 'admin-bookings-all');

    // Staff accounts.
    await staff.goto(`${base}/admin/staff`);
    const address = `smoke-${Date.now()}@example.test`;
    await staff.fill('#name', 'Smoke Test');
    await staff.fill('#email', address);
    await staff.getByRole('button', { name: 'เพิ่มและส่งคำเชิญ' }).click();
    check('staff can add a staff account', (await seen(staff, address)) && (await staff.getByText(/ส่งอีเมลคำเชิญแล้ว|บันทึกแล้ว/).count()) > 0);
    await staff.locator('tr', { hasText: address }).getByRole('button', { name: 'ปิดใช้งาน' }).click();
    check('staff can turn an account off', await staff.locator('tr', { hasText: address }).getByRole('button', { name: 'เปิดใช้งาน' }).waitFor({ timeout: 10_000 }).then(() => true, () => false));
    await shot(staff, 'admin-staff');
    await audit(staff, 'admin staff');

    await staff.goto(`${base}/admin/hotels`);
    check('staff sees hotels', (await staff.locator('tbody tr').count()) > 0);
    await shot(staff, 'admin-hotels');
    await staff.locator('tbody th a').first().click();
    await staff.waitForURL(/\/admin\/hotels\/\d+$/);
    await shot(staff, 'admin-hotel');
    const hotelUrl = staff.url().split(/[?#]/)[0] ?? '';
    await audit(staff, 'admin hotel');
    const photos = staff.locator('section#photos li');
    const before = await photos.count();
    const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
    await staff.setInputFiles('section#photos input[type=file]', [
      { name: 'smoke-1.png', mimeType: 'image/png', buffer: pixel },
      { name: 'smoke-2.png', mimeType: 'image/png', buffer: pixel },
    ]);
    await staff.locator('section#photos').getByRole('button', { name: 'อัปโหลด' }).click();
    await seen(staff, 'อัปโหลดแล้ว 2 รูป');
    await photos.nth(before + 1).waitFor({ timeout: 15_000 }).catch(() => undefined);
    check('staff can upload several photos at once', (await photos.count()) === before + 2);
    // Make the last photo the cover, then delete both test photos.
    const lastSrc = await photos.last().locator('img').getAttribute('src');
    await Promise.all([staff.waitForURL(/ok=/), photos.last().getByRole('button', { name: /ตั้งเป็นปก/ }).click()]);
    await seen(staff, 'บันทึกแล้ว');
    check('staff can choose the cover photo', (await photos.first().locator('img').getAttribute('src')) === lastSrc && (await photos.first().getByText('รูปปก').count()) === 1);
    await shot(staff, 'admin-hotel-photos');
    await Promise.all([staff.waitForURL(/ok=ok(%2F|\/)deleted/), photos.first().getByRole('button', { name: /^ลบ\s*รูปที่/ }).click()]);
    await seen(staff, 'ลบแล้ว');
    await staff.goto(hotelUrl);
    await Promise.all([staff.waitForURL(/ok=ok(%2F|\/)deleted/), photos.last().getByRole('button', { name: /^ลบ\s*รูปที่/ }).click()]);
    await seen(staff, 'ลบแล้ว');
    check('staff can delete photos', (await photos.count()) === before);
    // Logo: upload, see it, remove it.
    await staff.goto(hotelUrl);
    const logoSection = staff.locator('section[aria-labelledby=logo-title]');
    const hadLogo = (await logoSection.locator('img').count()) > 0;
    if (!hadLogo) {
      await logoSection.locator('input[type=file]').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: pixel });
      await logoSection.getByRole('button', { name: 'อัปโหลด' }).click();
      check('staff can upload a logo', await logoSection.locator('img').waitFor({ timeout: 15_000 }).then(() => true, () => false));
      await Promise.all([staff.waitForURL(/ok=ok(%2F|\/)deleted/), logoSection.getByRole('button', { name: 'ลบโลโก้' }).click()]);
      check('staff can remove a logo', (await logoSection.locator('img').count()) === 0);
    }
    // Coordinates are saved with the hotel.
    await staff.goto(hotelUrl);
    const oldLat = await staff.inputValue('#lat');
    const oldLng = await staff.inputValue('#lng');
    await staff.fill('#lat', '13.7563');
    await staff.fill('#lng', '100.5018');
    await Promise.all([staff.waitForURL(/ok=/), staff.getByRole('button', { name: 'บันทึกโรงแรม' }).click()]);
    await seen(staff, 'บันทึกแล้ว');
    check('staff can save coordinates', (await staff.inputValue('#lat')) === '13.7563' && (await staff.inputValue('#lng')) === '100.5018');
    await staff.fill('#lat', oldLat);
    await staff.fill('#lng', oldLng);
    await Promise.all([staff.waitForURL(/ok=/), staff.getByRole('button', { name: 'บันทึกโรงแรม' }).click()]);
    await seen(staff, 'บันทึกแล้ว');
    await staff.goto(hotelUrl);
    await Promise.all([staff.waitForURL(/ok=/), staff.getByRole('button', { name: 'บันทึกโรงแรม' }).click()]);
    check('staff can save a hotel', await seen(staff, 'บันทึกแล้ว'));
    const roomLink = staff.locator('section[aria-labelledby=rooms] li a').first();
    if ((await roomLink.count()) > 0) {
      await roomLink.click();
      await staff.waitForURL(/\/rooms\/\d+/);
      await shot(staff, 'admin-room');
      await audit(staff, 'admin room');
      await Promise.all([staff.waitForURL(/ok=/), staff.getByRole('button', { name: 'บันทึกห้อง' }).click()]);
      check('staff can save a room', await seen(staff, 'บันทึกแล้ว'));
      // Dated prices: add, refuse an overlap, delete.
      const roomUrl = staff.url().split('?')[0] ?? '';
      const offset = 500 + Math.floor(Math.random() * 3000);
      const from = new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
      const to = new Date(Date.now() + (offset + 6) * 86_400_000).toISOString().slice(0, 10);
      const addRate = async (): Promise<void> => {
        await staff.goto(roomUrl);
        await staff.fill('#rate-new-from', from);
        await staff.fill('#rate-new-to', to);
        for (const day of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) await staff.fill(`#rate-new-${day}`, '1234');
        await staff.getByRole('button', { name: 'เพิ่มช่วงราคา' }).click();
      };
      const plans = await staff.locator('#rates details').count();
      await addRate();
      check('staff can add a dated price', (await seen(staff, 'บันทึกแล้ว')) && (await staff.locator('#rates details').count()) === plans + 1);
      await shot(staff, 'admin-room-rates');
      await addRate();
      check('overlapping dated price is refused', await seen(staff, 'ซ้อนกับช่วงราคาอื่น'));
      await staff.goto(roomUrl);
      const added = staff.locator('#rates details', { hasText: '1,234' }).last();
      await added.locator('summary').click();
      await added.getByRole('button', { name: 'ลบช่วงนี้' }).click();
      check('staff can delete a dated price', (await seen(staff, 'ลบแล้ว')) && (await staff.locator('#rates details').count()) === plans);
    }
    await staff.goto(`${base}/admin/companies`);
    await shot(staff, 'admin-companies');
    await staff.locator('tbody th a').first().click();
    await staff.waitForURL(/\/admin\/companies\/\d+$/);
    await staff.locator('h2#members').waitFor({ timeout: 15_000 });
    check('staff sees company members', (await staff.locator('tbody tr').count()) > 0);
    await shot(staff, 'admin-company');
    await staff.goto(`${base}/`);
    await staff.waitForURL((url) => url.pathname === '/admin/bookings', { timeout: 10_000 }).catch(() => undefined);
    check('staff is kept out of the member area', new URL(staff.url()).pathname === '/admin/bookings');
  } finally {
    await browser.close();
    if (out) writeFileSync(join(out, 'results.txt'), `${results.join('\n')}\n`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
