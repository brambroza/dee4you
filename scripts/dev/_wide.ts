import { chromium } from 'playwright-core';
/** Check that the public landing page shows its sections after a jump to the bottom on a phone. */
async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
  await page.goto('http://localhost:3101/stay');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1500);
  console.log(await page.evaluate(() => ({
    hidden: [...document.querySelectorAll('[data-reveal]:not([data-revealed]), [data-reveal-group]:not([data-revealed])')].length,
    height: document.documentElement.scrollHeight,
    lastSectionBottom: Math.round([...document.querySelectorAll('main section')].pop()?.getBoundingClientRect().bottom ?? -1),
    footerTop: Math.round(document.querySelector('footer')!.getBoundingClientRect().top),
  })));
  await page.screenshot({ path: '/private/tmp/claude-501/s/481687568172/scratchpad/shots-brand/stay-bottom.png' });
  await browser.close();
}
void main();
