/**
 * Browser smoke test: a hotel account carried over from the old system signs
 * in with its old password, must choose a new one, and lands in the hotel
 * portal of its own hotel.
 *
 * Local database only. The wrapper makes one hotel account with an old-system
 * password and passes SMOKE_URL, LEGACY_EMAIL, LEGACY_PASSWORD, HOTEL_NAME.
 */
import { chromium, type Page } from 'playwright-core';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';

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
 * Sign in on the login page.
 * @param page page to use
 * @param password password to type
 */
async function signIn(page: Page, password: string): Promise<void> {
  await page.goto(`${base}/login`);
  await page.fill('#email', need('LEGACY_EMAIL'));
  await page.fill('#password', password);
  await Promise.all([page.waitForURL((url) => url.pathname !== '/login' || url.search !== ''), page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click()]);
}

/** Run every check. */
async function main(): Promise<void> {
  if (!/^http:\/\/(localhost|127\.0\.0\.1):/.test(base)) throw new Error('This test writes data: local address only');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ locale: 'th-TH' });
    await signIn(page, 'wrong-password-1');
    check('a wrong password is refused', await seen(page, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'));
    await signIn(page, need('LEGACY_PASSWORD'));
    check('the old password signs the hotel in and asks for a new one', new URL(page.url()).pathname === '/auth/set-password' && (await seen(page, 'ตั้งรหัสผ่านใหม่ก่อนใช้งาน')));
    await page.goto(`${base}/hotel`);
    check('the portal is closed until the password is changed', new URL(page.url()).pathname === '/auth/set-password');
    await page.fill('#password', 'new-hotel-password-1');
    await page.fill('#confirm', 'new-hotel-password-1');
    await Promise.all([page.waitForURL((url) => url.pathname.startsWith('/hotel')), page.getByRole('button', { name: 'บันทึกรหัสผ่าน', exact: true }).click()]);
    check('after the change the hotel lands in its portal', new URL(page.url()).pathname === '/hotel');
    check('the portal shows its own hotel', await seen(page, need('HOTEL_NAME')));
    await page.goto(`${base}/admin`);
    check('the back office stays closed to the hotel', new URL(page.url()).pathname.startsWith('/hotel'));
    await page.goto(`${base}/`);
    check('the member pages stay closed to the hotel', new URL(page.url()).pathname.startsWith('/hotel'));
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
