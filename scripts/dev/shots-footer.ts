/**
 * Screenshots and checks of the footer on the public pages, the login page
 * and the back office, on a wide screen and a phone. Read-only. Needs
 * SMOKE_URL, DEV_PASSWORD, SMOKE_STAFF and SMOKE_OUT.
 */
import { join } from 'node:path';
import { chromium, type Page } from 'playwright-core';
import { COMPANY_NAME_EN, COMPANY_NAME_TH } from '../../components/brand';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const out = process.env.SMOKE_OUT ?? '.';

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
 * Check the footer of the page that is open and capture it.
 * @param page page to look at
 * @param name name for the report and the file
 * @param phoneBar whether a fixed menu bar sits at the bottom of the screen
 */
async function footer(page: Page, name: string, phoneBar = false): Promise<void> {
  const element = page.locator('footer');
  const text = (await element.innerText().catch(() => '')) ?? '';
  check(`${name}: shows both company names`, text.includes(COMPANY_NAME_TH) && text.includes(COMPANY_NAME_EN));
  const facts = await page.evaluate(() => {
    const node = document.querySelector('footer') as HTMLElement;
    window.scrollTo(0, document.documentElement.scrollHeight);
    const box = node.getBoundingClientRect();
    const bar = [...document.querySelectorAll('nav')].find((nav) => getComputedStyle(nav).position === 'fixed' && getComputedStyle(nav).display !== 'none');
    return { bottom: Math.round(box.bottom), view: window.innerHeight, barTop: bar ? Math.round(bar.getBoundingClientRect().top) : null, sideways: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });
  check(`${name}: sits at the bottom of the page`, facts.bottom <= facts.view + 1 && facts.bottom >= facts.view - 100);
  if (phoneBar) check(`${name}: is not covered by the menu bar`, facts.barTop !== null && facts.bottom <= facts.barTop + 1);
  check(`${name}: no sideways scroll`, !facts.sideways);
  await page.screenshot({ path: join(out, `footer-${name}.png`) });
}

/** Run every check. */
async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [1280, 390]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 800 }, locale: 'th-TH' });
      const page = await context.newPage();
      await page.goto(`${base}/stay`);
      await footer(page, `stay-${width}`);
      await page.goto(`${base}/stay/find`);
      await footer(page, `find-${width}`);
      await page.goto(`${base}/login`);
      await footer(page, `login-${width}`);
      if (process.env.DEV_PASSWORD) {
        await page.fill('#email', process.env.SMOKE_STAFF ?? '');
        await page.fill('#password', process.env.DEV_PASSWORD);
        await Promise.all([page.waitForURL(/\/admin/), page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click()]);
        await page.goto(`${base}/admin/staff`);
        await footer(page, `admin-${width}`, width === 390);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
