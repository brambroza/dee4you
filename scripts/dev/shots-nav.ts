/**
 * Screenshots and checks of the top bar on desktop and phone, for staff, a
 * member and a visitor. Read-only. Needs SMOKE_URL, DEV_PASSWORD, SMOKE_STAFF,
 * SMOKE_MEMBER and SMOKE_OUT.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const out = process.env.SMOKE_OUT ?? '.';
const axeSource = readFileSync(join(process.cwd(), 'node_modules/axe-core/axe.min.js'), 'utf8');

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
 * Run the axe rules (WCAG 2 A and AA) and fail on serious or critical findings.
 * @param page page to audit
 * @param name page name for the report
 */
async function audit(page: Page, name: string): Promise<void> {
  await page.addScriptTag({ content: axeSource });
  const found = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Document, options: object) => Promise<{ violations: { id: string; impact: string | null; nodes: { target: unknown[] }[] }[] }> } }).axe;
    const result = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical').map((violation) => `${violation.id} (${violation.nodes.slice(0, 3).map((node) => String(node.target[0] ?? '')).join(' | ')})`);
  });
  check(`accessibility: ${name}${found.length > 0 ? ` -> ${found.join('; ')}` : ''}`, found.length === 0);
}

/**
 * Sign in on a new page of the given width.
 * @param browser running browser
 * @param email login e-mail
 * @param width viewport width
 * @returns the page after sign-in
 */
async function signIn(browser: Browser, email: string, width: number): Promise<Page> {
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 800 }, locale: 'th-TH' });
  const page = await context.newPage();
  await page.goto(`${base}/login`);
  await page.fill('#email', email);
  await page.fill('#password', process.env.DEV_PASSWORD ?? '');
  await Promise.all([page.waitForURL((url) => !url.pathname.startsWith('/login')), page.click('button[type=submit]')]);
  await page.locator('main').first().waitFor();
  return page;
}

/** Take the screenshots and run the checks. */
async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [1280, 900]) {
      const staff = await signIn(browser, process.env.SMOKE_STAFF ?? '', width);
      await staff.goto(`${base}/admin/tax`);
      await staff.locator('main').first().waitFor();
      const nav = staff.locator('header nav');
      check(`${width}: brand, nine entries and the account share one row`, (await nav.locator('a').count()) === 9 && (await staff.locator('header').evaluate((node) => node.getBoundingClientRect().height)) < 70);
      if (width >= 1280) check(`${width}: every entry fits without scrolling`, await nav.evaluate((node) => node.scrollWidth <= node.clientWidth));
      check(`${width}: sign-out is reachable by name`, (await staff.getByRole('button', { name: 'ออกจากระบบ' }).count()) === 1);
      check(`${width}: the current entry is marked`, (await nav.locator('a[aria-current="page"]').innerText()).trim() === 'ใบกำกับภาษี');
      check(`${width}: the page does not scroll sideways`, await staff.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      check(`${width}: the bottom bar is hidden`, !(await staff.locator('nav.fixed').isVisible()));
      await audit(staff, `admin top bar at ${width}`);
      await staff.screenshot({ path: join(out, `nav-admin-${width}.png`), clip: { x: 0, y: 0, width, height: 260 } });
      await staff.context().close();
    }

    const phone = await signIn(browser, process.env.SMOKE_STAFF ?? '', 390);
    await phone.goto(`${base}/admin/bookings`);
    await phone.locator('main').first().waitFor();
    const bar = phone.locator('nav.fixed');
    check('phone: four entries and "more" in the bottom bar', (await bar.locator('a').count()) === 4 && (await bar.getByRole('button', { name: 'เพิ่มเติม' }).count()) === 1);
    check('phone: the account link is in the header', await phone.locator('header a[href="/account"]').isVisible());
    check('phone: no sideways scroll', await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await audit(phone, 'admin phone, menu closed');
    await phone.screenshot({ path: join(out, 'nav-admin-phone.png') });
    await bar.getByRole('button', { name: 'เพิ่มเติม' }).click();
    check('phone: "more" opens the other five entries', (await phone.locator('#more-menu a').count()) === 5 && (await bar.getByRole('button', { name: 'เพิ่มเติม' }).getAttribute('aria-expanded')) === 'true');
    await audit(phone, 'admin phone, menu open');
    await phone.screenshot({ path: join(out, 'nav-admin-phone-more.png') });
    await phone.keyboard.press('Escape');
    check('phone: Escape closes the sheet', (await phone.locator('#more-menu').count()) === 0);
    await bar.getByRole('button', { name: 'เพิ่มเติม' }).click();
    await Promise.all([phone.waitForURL(/\/admin\/tax$/), phone.locator('#more-menu a[href="/admin/tax"]').click()]);
    await phone.locator('main').first().waitFor();
    check('phone: choosing an entry closes the sheet and marks "more"', (await phone.locator('#more-menu').count()) === 0 && ((await bar.getByRole('button', { name: 'เพิ่มเติม' }).getAttribute('class')) ?? '').includes('text-deep'));
    await phone.context().close();

    for (const width of [1280, 390]) {
      const member = await signIn(browser, process.env.SMOKE_MEMBER ?? '', width);
      check(`member ${width}: no sideways scroll`, await member.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      check(`member ${width}: the quota is shown`, (await member.getByText('โควต้าคงเหลือเดือนนี้').filter({ visible: true }).count()) === 1);
      await audit(member, `member top bar at ${width}`);
      await member.screenshot({ path: join(out, `nav-member-${width}.png`), clip: { x: 0, y: 0, width, height: width < 500 ? 844 : 260 } });
      await member.context().close();
    }

    for (const width of [1280, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 800 }, locale: 'th-TH' });
      const visitor = await context.newPage();
      await visitor.goto(`${base}/stay`);
      await visitor.locator('main').first().waitFor();
      check(`visitor ${width}: no sideways scroll`, await visitor.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      await audit(visitor, `public top bar at ${width}`);
      await visitor.screenshot({ path: join(out, `nav-stay-${width}.png`), clip: { x: 0, y: 0, width, height: 220 } });
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
