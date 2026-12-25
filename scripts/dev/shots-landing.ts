/**
 * Checks and screenshots of the public landing page. Read-only.
 * Needs SMOKE_URL and SMOKE_OUT.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Page } from 'playwright-core';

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

/** Open the landing page on desktop and phone and check it. */
async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [1280, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'th-TH' });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(`${base}/`);
      await page.locator('main').first().waitFor();
      check(`${width}: a visitor lands on /stay`, new URL(page.url()).pathname === '/stay');
      const title = await page.title();
      check(`${width}: the title carries both search terms`, title.includes('โรงแรมเซล') && title.includes('โรงแรมพนักงานขาย'));
      check(`${width}: one h1 with the keywords`, (await page.locator('h1').count()) === 1 && /เซล.*พนักงานขาย/.test(await page.locator('h1').innerText()));
      const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      check(`${width}: a description is set`, description.includes('พนักงานขาย'));
      check(`${width}: a canonical link is set`, ((await page.locator('link[rel="canonical"]').getAttribute('href')) ?? '').endsWith('/stay'));
      check(`${width}: not indexed while the switch is off`, ((await page.locator('meta[name="robots"]').getAttribute('content')) ?? '').includes('noindex'));
      check(`${width}: the questions moved off the landing page`, (await page.locator('script[type="application/ld+json"]').count()) === 0 && (await page.locator('main details').count()) === 0);
      check(`${width}: the landing page links to the questions and the contact page`, (await page.locator('main a[href="/stay/faq"]').count()) === 1 && (await page.locator('main a[href="/stay/contact"]').count()) === 1);
      // The figure counts up from zero: read it when the animation is over.
      await page.locator('section[aria-label="ตัวเลขของระบบ"]').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('section[aria-label="ตัวเลขของระบบ"] [data-count]:not([data-counted="done"])').length === 0);
      const figure = Number((await page.locator('section[aria-label="ตัวเลขของระบบ"] .num').first().innerText()).trim());
      check(`${width}: the hotel count is a real number (${figure})`, Number.isInteger(figure) && figure > 0);
      check(`${width}: provinces and example hotels are listed`, (await page.locator('#province-title + ul a').count()) >= 4 && (await page.locator('#hotels-title').count()) === 1);
      check(`${width}: the search form is in the hero`, await page.locator('#province').isVisible());
      check(`${width}: no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      // Sections come in as they scroll into view: go through the page once.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 120));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1500);
      check(`${width}: every section is revealed`, await page.evaluate(() => [...document.querySelectorAll('[data-reveal], [data-reveal-group] > *')].every((element) => Number(getComputedStyle(element).opacity) > 0.95)));
      await audit(page, `landing at ${width}`);
      await page.screenshot({ path: join(out, `landing-${width}.png`), fullPage: true });
      if (width === 1280) {
        await page.goto(`${base}/stay/faq`);
        await page.locator('main').first().waitFor();
        const faq = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}') as { '@type'?: string; mainEntity?: unknown[] };
        check('the questions page has FAQ structured data', faq['@type'] === 'FAQPage' && (faq.mainEntity?.length ?? 0) >= 1);
        check('the questions page has one h1 with the keywords', (await page.locator('h1').count()) === 1 && /เซล.*พนักงานขาย/.test(await page.locator('h1').innerText()));
        await page.locator('details summary').first().click();
        check('a question opens', await page.locator('details[open] p').first().isVisible());
        // Let the entrance animation end: half-faded text fails the contrast rule.
        await page.waitForTimeout(1500);
        await audit(page, 'questions page');
        await page.goto(`${base}/stay/contact`);
        await page.locator('main').first().waitFor();
        check('the contact page opens', (await page.locator('h1').innerText()).trim() === 'ติดต่อเรา');
        await page.waitForTimeout(1500);
        await audit(page, 'contact page');
        await page.goto(`${base}/stay`);
        await page.locator('main').first().waitFor();
        await Promise.all([page.waitForURL(/province=\d+/), page.locator('#province-title + ul a').first().click()]);
        await page.locator('main').first().waitFor();
        check('a province link opens search results', (await page.locator('h1').innerText()).trim() === 'ค้นหาที่พัก' && (await page.getByText(/^พบ/).count()) > 0);
        check('search results are titled as search and not indexed', (await page.title()).startsWith('ค้นหาที่พัก') && ((await page.locator('meta[name="robots"]').getAttribute('content')) ?? '').includes('noindex'));
        await page.goto(`${base}/stay`);
        await Promise.all([page.waitForURL(/in=/), page.getByRole('button', { name: 'ค้นหาโรงแรม' }).click()]);
        check('the hero search goes to results', (await page.locator('h1').innerText()).trim() === 'ค้นหาที่พัก');
      }
      check(`${width}: no page errors`, errors.length === 0);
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
