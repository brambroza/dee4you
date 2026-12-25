/**
 * Browser smoke test of the protections added on 2026-12-25: the forced
 * password change after a sign-in with the password of the old system, the
 * request limits and hidden field of the public forms, the scheduler card of
 * the back office and, on a second instance that has captcha keys, the captcha.
 *
 * Local database only. The wrapper makes a member that only has an old-system
 * password, opens the public channel, clears the request counters and passes:
 *   SMOKE_URL (captcha off), SMOKE_CAPTCHA_URL (captcha on, test keys),
 *   SMOKE_DB, DEV_PASSWORD, SMOKE_STAFF, LEGACY_EMAIL, LEGACY_PASSWORD,
 *   PUBLIC_SLUG, PUBLIC_ROOM_ID, SMOKE_OUT (optional)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';
import { CAPTCHA_FIELD, verifyCaptcha } from '../../lib/captcha';
import { HONEYPOT_FIELD, LIMITS } from '../../lib/guard';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const captchaBase = process.env.SMOKE_CAPTCHA_URL ?? '';
const out = process.env.SMOKE_OUT ?? '';
const GUEST_MAIL = 'smoke-guard@example.test';
const NEW_PASSWORD = 'new-password-for-smoke-1';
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
 * Run one query on the local database.
 * @param sql statement
 * @returns its output, trimmed
 */
function query(sql: string): string {
  return execFileSync('psql', [need('SMOKE_DB'), '-Atc', sql], { encoding: 'utf8' }).trim();
}

/**
 * Submit the form a button belongs to and wait for the redirect.
 * @param page page with the form
 * @param name visible name of the button
 */
async function submit(page: Page, name: string): Promise<void> {
  await page.evaluate(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('ok');
    url.searchParams.delete('error');
    window.history.replaceState(window.history.state, '', url);
  });
  await Promise.all([page.waitForURL(/(ok|error)=/), page.getByRole('button', { name, exact: true }).first().click()]);
}

/**
 * Fill in the public booking form, without sending it.
 * @param page visitor page
 * @param origin instance to use
 * @param offset days from today of the check-in
 */
async function fillBooking(page: Page, origin: string, offset: number): Promise<void> {
  await page.goto(`${origin}/stay/${need('PUBLIC_SLUG')}/book?room=${need('PUBLIC_ROOM_ID')}&in=${day(offset)}&out=${day(offset + 1)}&units=1&guests=2`);
  await page.fill('#guest_name', 'สโมค การ์ด');
  await page.fill('#guest_phone', '0897654321');
  await page.fill('#guest_email', GUEST_MAIL);
  await page.check('input[name=accept]');
}

/**
 * Count the test bookings.
 * @returns number of bookings made by this test
 */
function bookings(): number {
  return Number(query(`select count(*) from bookings where guest_email='${GUEST_MAIL}'`));
}

/**
 * Forced password change after a sign-in with the password of the old system.
 * @param browser browser to use
 */
async function passwordGate(browser: Browser): Promise<void> {
  const email = need('LEGACY_EMAIL');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
  const page = await context.newPage();
  page.on('pageerror', (error) => check(`no page error (${error.message})`, false));
  await page.goto(`${base}/login`);
  await page.fill('#email', email);
  await page.fill('#password', need('LEGACY_PASSWORD'));
  await Promise.all([page.waitForURL(/\/auth\/set-password/), page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click()]);
  check('the old password signs in and lands on the password form', await seen(page, 'ตั้งรหัสผ่านใหม่ก่อนใช้งาน'));
  check('the form says why', await seen(page, /รหัสผ่านจากระบบเดิม/));
  check('the account is marked in the database', query(`select raw_app_meta_data->>'legacy_password' from auth.users where email='${email}'`) === 'true');
  await audit(page, 'forced password form');
  await shot(page, 'guard-1-forced');
  for (const path of ['/', '/bookings', '/hotels', '/account', '/admin', '/hotel']) {
    await page.goto(`${base}${path}`);
    check(`${path} is closed until the password is changed`, new URL(page.url()).pathname === '/auth/set-password');
  }
  const api = await page.request.get(`${base}/api/inbox`, { maxRedirects: 0 });
  check('the inbox API is closed too', api.status() === 303 && (api.headers().location ?? '').includes('/auth/set-password'));
  await page.goto(`${base}/stay`);
  check('public pages stay open', new URL(page.url()).pathname === '/stay');

  await page.goto(`${base}/auth/set-password`);
  await page.fill('#password', need('LEGACY_PASSWORD'));
  await page.fill('#confirm', need('LEGACY_PASSWORD'));
  await submit(page, 'บันทึกรหัสผ่าน');
  check('the old password is refused as the new one', await seen(page, 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม'));
  await page.fill('#password', NEW_PASSWORD);
  await page.fill('#confirm', `${NEW_PASSWORD}x`);
  await submit(page, 'บันทึกรหัสผ่าน');
  check('two different entries are refused', await seen(page, /ตรงกันทั้งสองช่อง/));
  check('still marked after refused tries', query(`select raw_app_meta_data->>'legacy_password' from auth.users where email='${email}'`) === 'true');
  await page.fill('#password', NEW_PASSWORD);
  await page.fill('#confirm', NEW_PASSWORD);
  await submit(page, 'บันทึกรหัสผ่าน');
  check('a new password is accepted', await seen(page, 'ตั้งรหัสผ่านแล้ว'));
  check('the member lands on the home page', new URL(page.url()).pathname === '/');
  check('the mark is lifted', query(`select raw_app_meta_data->>'legacy_password' from auth.users where email='${email}'`) === 'false');
  check('the old hash is gone', query(`select count(*) from legacy_credentials where email='${email}'`) === '0');
  await page.goto(`${base}/bookings`);
  check('pages open again', new URL(page.url()).pathname === '/bookings');
  await context.close();

  const again = await browser.newContext({ locale: 'th-TH' });
  const second = await again.newPage();
  await second.goto(`${base}/login`);
  await second.fill('#email', email);
  await second.fill('#password', need('LEGACY_PASSWORD'));
  await Promise.all([second.waitForURL(/error=/), second.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click()]);
  check('the old password no longer works', await seen(second, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'));
  await second.fill('#email', email);
  await second.fill('#password', NEW_PASSWORD);
  await Promise.all([second.waitForURL((url) => url.pathname === '/'), second.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click()]);
  check('the new password signs in without the forced form', new URL(second.url()).pathname === '/');
  await again.close();
}

/**
 * Request limits and the hidden field of the public forms (captcha off).
 * @param browser browser to use
 */
async function limits(browser: Browser): Promise<void> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
  const page = await context.newPage();
  page.on('pageerror', (error) => check(`no page error (${error.message})`, false));

  // Hidden field
  await fillBooking(page, base, 70);
  check('no captcha widget when the captcha is off', (await page.locator(`[name="${CAPTCHA_FIELD}"], iframe[src*="challenges.cloudflare.com"]`).count()) === 0);
  check('the hidden field is out of sight and out of the tab order', await page.locator(`input[name=${HONEYPOT_FIELD}]`).evaluate((element) => element.getBoundingClientRect().right < 0 && (element as HTMLInputElement).tabIndex === -1));
  await audit(page, 'booking form with the hidden field');
  await page.locator(`input[name=${HONEYPOT_FIELD}]`).evaluate((element) => ((element as HTMLInputElement).value = 'http://spam.example'));
  await submit(page, 'จองและไปหน้าชำระเงิน');
  check('a form with the hidden field filled is refused', await seen(page, /ข้อมูลไม่ครบหรือไม่ถูกต้อง/));
  check('and books nothing', bookings() === 0);
  await fillBooking(page, base, 70);
  await Promise.all([page.waitForURL(/\/stay\/booking\/\d+\?/), page.getByRole('button', { name: 'จองและไปหน้าชำระเงิน' }).click()]);
  check('a normal booking still goes through', bookings() === 1);

  // Find a booking
  query("delete from rate_limits where bucket='public-find'");
  let refusedAt = 0;
  for (let attempt = 1; attempt <= LIMITS['public-find'].limit + 1 && refusedAt === 0; attempt += 1) {
    await page.goto(`${base}/stay/find`);
    await page.fill('#code', '20270101/1');
    await page.fill('#contact', '0800000000');
    await submit(page, 'เปิดการจอง');
    if (page.url().includes('public/rate-limited')) refusedAt = attempt;
    else if (attempt === 1) check('a wrong lookup gets the usual answer', await seen(page, /ไม่พบการจอง/));
  }
  check(`looking up is refused from request ${LIMITS['public-find'].limit + 1} (got ${refusedAt})`, refusedAt === LIMITS['public-find'].limit + 1);
  check('with a message', await seen(page, /ทำรายการถี่เกินไป/));
  await audit(page, 'lookup form after the limit');
  await shot(page, 'guard-2-limit');

  // Password link
  query("delete from rate_limits where bucket='password-link'");
  refusedAt = 0;
  for (let attempt = 1; attempt <= LIMITS['password-link'].limit + 1 && refusedAt === 0; attempt += 1) {
    await page.goto(`${base}/login`);
    await page.getByText('เข้าใช้ครั้งแรก หรือลืมรหัสผ่าน').click();
    await page.fill('#reset-email', 'nobody-smoke-guard@example.test');
    await submit(page, 'ส่งลิงก์ตั้งรหัสผ่าน');
    if (page.url().includes('auth/rate-limited')) refusedAt = attempt;
  }
  check(`asking for a password link is refused from request ${LIMITS['password-link'].limit + 1} (got ${refusedAt})`, refusedAt === LIMITS['password-link'].limit + 1);
  check('with a message', await seen(page, /ขอลิงก์ถี่เกินไป/));

  // Booking
  query(`delete from rate_limits where bucket='public-book'; insert into rate_limits (bucket, key_hash, window_start, hits) select 'public-book', encode(extensions.digest(k, 'sha256'), 'hex'), to_timestamp(floor(extract(epoch from now()) / ${LIMITS['public-book'].seconds}) * ${LIMITS['public-book'].seconds}), ${LIMITS['public-book'].limit} from unnest(array['unknown', '::1', '127.0.0.1', '::ffff:127.0.0.1']) k`);
  await fillBooking(page, base, 72);
  await submit(page, 'จองและไปหน้าชำระเงิน');
  check('booking is refused past the limit', await seen(page, /ทำรายการถี่เกินไป/));
  check('and books nothing', bookings() === 1);
  check('no raw address is stored', query("select count(*) from rate_limits where key_hash !~ '^[0-9a-f]{64}$'") === '0');
  query('delete from rate_limits');
  await context.close();
}

/**
 * The scheduler card of the back office.
 * @param browser browser to use
 */
async function schedulerCard(browser: Browser): Promise<void> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'th-TH' });
  const page = await context.newPage();
  await page.goto(`${base}/login`);
  await page.fill('#email', need('SMOKE_STAFF'));
  await page.fill('#password', need('DEV_PASSWORD'));
  await Promise.all([page.waitForURL(/\/admin/), page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click()]);
  await page.goto(`${base}/admin`);
  const card = page.locator('section[aria-labelledby=scheduler]');
  check('the overview shows the scheduler', (await card.locator('li').count()) === 3);
  check('each job has a state', (await card.locator('.chip').count()) === 3 && (await card.getByText('ยังไม่ได้ตั้ง').count()) === 0);
  check('the job that runs every 5 minutes has run', (await card.locator('li').first().getByText(/ล่าสุด/).count()) === 1);
  check('no job is reported as broken', (await card.getByRole('alert').count()) === 0);
  await audit(page, 'overview with the scheduler card');
  await card.scrollIntoViewIfNeeded();
  await shot(page, 'guard-3-scheduler');
  await context.close();
}

/**
 * The captcha, on the instance that has the test keys.
 * @param browser browser to use
 */
async function captcha(browser: Browser): Promise<void> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
  const page = await context.newPage();
  const token = page.locator(`input[name="${CAPTCHA_FIELD}"]`);
  /** Wait until the widget has put a token into the form. */
  const solved = async (): Promise<boolean> => page.waitForFunction((name) => ((document.querySelector(`input[name="${name}"]`) as HTMLInputElement | null)?.value ?? '') !== '', CAPTCHA_FIELD, { timeout: 20_000 }).then(() => true, () => false);

  await page.goto(`${captchaBase}/stay/find`);
  check('the lookup form shows the captcha', await solved());
  await audit(page, 'lookup form with the captcha');
  await shot(page, 'guard-4-captcha');
  await page.fill('#code', '20270101/1');
  await page.fill('#contact', '0800000000');
  await submit(page, 'เปิดการจอง');
  check('with a token the lookup goes on to its usual answer', await seen(page, /ไม่พบการจอง/));

  await page.goto(`${captchaBase}/stay/find`);
  await solved();
  await page.fill('#code', '20270101/1');
  await page.fill('#contact', '0800000000');
  await token.evaluate((element) => ((element as HTMLInputElement).value = ''));
  await submit(page, 'เปิดการจอง');
  check('without a token the lookup is refused', await seen(page, /ยืนยันว่าไม่ใช่โปรแกรมอัตโนมัติไม่สำเร็จ/));

  await page.goto(`${captchaBase}/stay/find`);
  await solved();
  await page.fill('#code', '20270101/1');
  await page.fill('#contact', '0800000000');
  await token.evaluate((element) => ((element as HTMLInputElement).value = 'made-up-token'));
  await submit(page, 'เปิดการจอง');
  // The test secret of the running instance accepts any token; the refusal is checked below with the secret that always refuses.
  check('the instance asks the checking service', await seen(page, /ไม่พบการจอง/));
  check('the checking service refuses with the always-fail test secret', (await verifyCaptcha('made-up-token', { siteKey: 'x', secretKey: '2x0000000000000000000000000000000AA' })) === false);
  check('and accepts with the always-pass test secret', (await verifyCaptcha('made-up-token', { siteKey: 'x', secretKey: '1x0000000000000000000000000000000AA' })) === true);

  const before = bookings();
  await fillBooking(page, captchaBase, 74);
  check('the booking form shows the captcha', await solved());
  await token.evaluate((element) => ((element as HTMLInputElement).value = ''));
  await submit(page, 'จองและไปหน้าชำระเงิน');
  check('booking without a token is refused', await seen(page, /ยืนยันว่าไม่ใช่โปรแกรมอัตโนมัติไม่สำเร็จ/));
  check('and books nothing', bookings() === before);
  await fillBooking(page, captchaBase, 74);
  await solved();
  await Promise.all([page.waitForURL(/\/stay\/booking\/\d+\?/), page.getByRole('button', { name: 'จองและไปหน้าชำระเงิน' }).click()]);
  check('booking with a token goes through', bookings() === before + 1);
  await context.close();
}

/**
 * Run every check.
 */
async function main(): Promise<void> {
  for (const address of [base, captchaBase]) {
    if (address && !/^http:\/\/(localhost|127\.0\.0\.1):/.test(address)) throw new Error('This test writes data: local address only');
  }
  const browser: Browser = await chromium.launch({ channel: 'chrome' });
  try {
    await passwordGate(browser);
    await limits(browser);
    await schedulerCard(browser);
    if (captchaBase) await captcha(browser);
    else console.log('SKIP captcha (no SMOKE_CAPTCHA_URL)');
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
