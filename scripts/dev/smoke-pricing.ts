/**
 * Browser smoke test of cost prices, markup and discounts: staff set a cost,
 * markups, a promotion, a company discount and coupons; a member and a
 * visitor then see and book the discounted prices.
 *
 * Local database only. The wrapper removes earlier test rules and passes:
 *   SMOKE_URL, DEV_PASSWORD, SMOKE_STAFF, SMOKE_MEMBER, PRICE_HOTEL_ID,
 *   PRICE_ROOM_ID, PRICE_SLUG, PRICE_COMPANY_ID, SMOKE_OUT (optional)
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';
import { promptPayQr } from '../../lib/payment-qr';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const out = process.env.SMOKE_OUT ?? '';
const PAY_ID = '0812345678';
const GUEST_MAIL = 'smoke-price@example.test';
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
 * Run every check.
 */
async function main(): Promise<void> {
  if (!/^http:\/\/(localhost|127\.0\.0\.1):/.test(base)) throw new Error('This test writes data: local address only');
  const hotelId = need('PRICE_HOTEL_ID');
  const roomId = need('PRICE_ROOM_ID');
  const slug = need('PRICE_SLUG');
  const companyId = need('PRICE_COMPANY_ID');
  const stay = `in=${day(195)}&out=${day(197)}`;
  const roomPath = `${base}/admin/hotels/${hotelId}/rooms/${roomId}`;
  const browser: Browser = await chromium.launch({ channel: 'chrome' });
  try {
    const staff = await signIn(browser, need('SMOKE_STAFF'), 1280);
    const member = await signIn(browser, need('SMOKE_MEMBER'), 390);
    const guest = await (await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' })).newPage();
    guest.on('pageerror', (error) => check(`no page error (${error.message})`, false));
    const memberRoom = member.locator(`article:has(input[name=room][value="${roomId}"])`);
    const guestRoom = guest.locator(`article:has(input[name=room][value="${roomId}"])`);

    // Before: the stored selling price
    await member.goto(`${base}/hotels/${slug}?${stay}&guests=1`);
    const before = Number(((await memberRoom.locator('.text-price').innerText()).match(/[\d,]+/) ?? ['0'])[0].replace(/,/g, ''));
    check('the member sees the stored selling price first', before > 0);
    check('no discount is shown yet', (await memberRoom.locator('s').count()) === 0);
    const memberCostLeak = await member.request.get(`${base}/admin/pricing`);
    check('a member cannot open the pricing page', !new URL(memberCostLeak.url()).pathname.startsWith('/admin/pricing'));

    // Global markup
    await staff.goto(`${base}/admin/pricing`);
    await audit(staff, 'pricing page');
    await staff.selectOption('#markup-global-kind', 'percent');
    await staff.fill('#markup-global-value', '501');
    await submit(staff, 'บันทึก markup');
    check('a markup over 500% is refused', staff.url().includes('error=price'));
    await staff.selectOption('#markup-global-kind', 'percent');
    await staff.fill('#markup-global-value', '10');
    await submit(staff, 'บันทึก markup');
    check('the global markup is saved', staff.url().includes('ok=') && (await seen(staff, 'ตอนนี้: 10%')));

    // Cost of the room
    await staff.goto(roomPath);
    for (const dayKey of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) await staff.fill(`#cost_${dayKey}`, '500');
    await submit(staff, 'บันทึกราคาทุน');
    const costTable = staff.locator('section#cost table');
    check('cost plus the global markup gives 550', staff.url().includes('ok=') && (await costTable.locator('tbody tr').first().innerText()).replace(/\s+/g, ' ').includes('500 10% 550 50'));
    await staff.selectOption('#markup-room-kind', 'baht');
    await staff.fill('#markup-room-value', '300');
    await submit(staff, 'บันทึก markup');
    check('the room markup of 300 baht gives 800', (await costTable.locator('tbody tr').first().innerText()).replace(/\s+/g, ' ').includes('500 300 บาท 800 300'));
    await audit(staff, 'room page with cost');
    await shot(staff, 'price-01-room');
    await staff.goto(`${base}/admin/hotels/${hotelId}`);
    await staff.selectOption('#markup-hotel-kind', 'percent');
    await staff.fill('#markup-hotel-value', '20');
    await submit(staff, 'บันทึก markup');
    check('the hotel markup is saved', staff.url().includes('ok=') && (await seen(staff, 'ตอนนี้: 20%')));
    await staff.goto(roomPath);
    check('the room markup still wins over the hotel one', (await costTable.locator('tbody tr').first().innerText()).replace(/\s+/g, ' ').includes('800'));

    await member.reload();
    check('the member now sees cost plus markup (1600 for two nights)', (await memberRoom.locator('.text-price').innerText()).replace(/,/g, '').includes('1600'));
    check('the member page does not show the cost', !(await body(member)).includes('ราคาทุน'));

    // Promotion
    await staff.goto(`${base}/admin/pricing`);
    await staff.fill('#promo-name', 'SMOKE ลด 10%');
    await staff.selectOption('#promo-hotel', hotelId);
    await staff.fill('#promo-from', day(190));
    await staff.fill('#promo-to', day(200));
    await staff.selectOption('#promo-kind', 'percent');
    await staff.fill('#promo-value', '95');
    await submit(staff, 'เพิ่มโปรโมชัน');
    check('a promotion over 90% is refused', staff.url().includes('error=price'));
    await staff.fill('#promo-name', 'SMOKE ลด 10%');
    await staff.selectOption('#promo-hotel', hotelId);
    await staff.fill('#promo-from', day(190));
    await staff.fill('#promo-to', day(200));
    await staff.fill('#promo-value', '10');
    await submit(staff, 'เพิ่มโปรโมชัน');
    check('the promotion is added', staff.url().includes('ok=') && (await seen(staff, 'SMOKE ลด 10%')));
    await guest.goto(`${base}/stay/${slug}?${stay}&guests=1`);
    check('a visitor sees the promotion price 1440', (await guestRoom.locator('.text-price').innerText()).replace(/,/g, '').includes('1440'));
    check('the normal price is struck through with the cut', (await guestRoom.locator('s').innerText()).replace(/,/g, '').includes('1600') && (await guestRoom.innerText()).includes('ลด 10%'));
    await audit(guest, 'public hotel with a promotion');
    await shot(guest, 'price-02-public-hotel');

    // Company discount
    await staff.goto(`${base}/admin/companies/${companyId}`);
    await staff.selectOption('#discount-kind', 'percent');
    await staff.fill('#discount-value', '5');
    await submit(staff, 'บันทึกส่วนลด');
    check('the company discount is saved', staff.url().includes('ok='));
    await member.reload();
    check('the member sees promotion and company discount (1368)', (await memberRoom.locator('.text-price').innerText()).replace(/,/g, '').includes('1368'));
    await guest.reload();
    check('the visitor price is unchanged by the company discount', (await guestRoom.locator('.text-price').innerText()).replace(/,/g, '').includes('1440'));

    // Coupons
    await staff.goto(`${base}/admin/pricing`);
    await staff.fill('#coupon-code', 'ab');
    await staff.evaluate(() => document.querySelector('#coupon-code')?.removeAttribute('pattern'));
    await staff.evaluate(() => document.querySelector('#coupon-code')?.removeAttribute('minlength'));
    await staff.fill('#coupon-value', '50');
    await submit(staff, 'เพิ่มโค้ด');
    check('a code that is too short is refused', decodeURIComponent(staff.url()).includes('error=coupon/invalid-code'));
    for (const [code, kind, value, audience] of [['smoke50', 'baht', '50', 'all'], ['SMOKEPUB', 'percent', '10', 'public']] as const) {
      await staff.fill('#coupon-code', code);
      await staff.selectOption('#coupon-kind', kind);
      await staff.fill('#coupon-value', value);
      await staff.selectOption('#coupon-audience', audience);
      await staff.fill('#coupon-to', day(30));
      await submit(staff, 'เพิ่มโค้ด');
      check(`coupon ${code.toUpperCase()} is added`, staff.url().includes('ok=') && (await seen(staff, code.toUpperCase())));
    }
    await staff.fill('#coupon-code', 'SMOKE50');
    await staff.fill('#coupon-value', '5');
    await submit(staff, 'เพิ่มโค้ด');
    check('a code cannot be added twice', decodeURIComponent(staff.url()).includes('error=coupon/duplicate'));
    await audit(staff, 'pricing page with rows');
    await shot(staff, 'price-03-pricing');

    // Member books with a coupon
    const memberBook = `${base}/hotels/${slug}/book?room=${roomId}&${stay}&units=1&guests=1`;
    await member.goto(memberBook);
    check('the member booking page totals 1368', (await body(member)).includes('1368 บาท'));
    await member.fill('#coupon', 'smokepub');
    await Promise.all([member.waitForURL(/coupon=/), member.getByRole('button', { name: 'ใช้โค้ด' }).click()]);
    check('a public code is refused for a member', (await seen(member, 'โค้ดส่วนลดนี้ใช้กับช่องทางการจองนี้ไม่ได้')) && (await body(member)).includes('1368 บาท'));
    await member.fill('#coupon', "x' or 1=1");
    await Promise.all([member.waitForURL(/coupon=x/), member.getByRole('button', { name: 'ใช้โค้ด' }).click()]);
    check('junk is treated as an unknown code', await seen(member, /ไม่พบโค้ดส่วนลดนี้/));
    await member.fill('#coupon', 'smoke50');
    await Promise.all([member.waitForURL(/coupon=smoke50/i), member.getByRole('button', { name: 'ใช้โค้ด' }).click()]);
    check('the coupon takes 50 baht (1318)', (await seen(member, /ใช้โค้ด SMOKE50 แล้ว/)) && (await body(member)).includes('1318 บาท'));
    check('the summary shows the normal price and the discounts', (await body(member)).includes('1600') && (await body(member)).includes('−232') && (await body(member)).includes('−50'));
    await audit(member, 'member booking form with a coupon');
    await shot(member, 'price-04-member-book');
    await member.fill('#guest_phone', '0812345678');
    await Promise.all([member.waitForURL(/\/bookings\/\d+/), member.getByRole('button', { name: 'ส่งคำขอจอง' }).click()]);
    const memberBooking = new URL(member.url()).pathname.split('/').pop() ?? '';
    const detail = await body(member);
    check('the booking is charged 1318 and shows what was saved', detail.includes('1318 บาท') && detail.includes('1600') && detail.includes('โค้ด SMOKE50'));
    check('the member booking shows no cost', !detail.includes('ราคาทุน') && !detail.includes('กำไร'));
    await shot(member, 'price-05-member-booking');
    await staff.goto(`${base}/admin/bookings/${memberBooking}`);
    const adminDetail = await body(staff);
    check('staff see cost 1000 and profit 318', adminDetail.includes('ราคาทุน') && adminDetail.includes('1000 บาท') && adminDetail.includes('318 บาท'));
    await shot(staff, 'price-06-admin-booking');

    // Visitor books with the public coupon
    const guestBook = `${base}/stay/${slug}/book?room=${roomId}&${stay}&units=1&guests=1`;
    await guest.goto(`${guestBook}&coupon=SMOKEPUB`);
    check('the public coupon takes 10% (1296)', (await seen(guest, /ใช้โค้ด SMOKEPUB แล้ว/)) && (await body(guest)).includes('1296 บาท'));
    await audit(guest, 'public booking form with a coupon');
    await guest.fill('#guest_name', 'สโมค ราคา');
    await guest.fill('#guest_phone', '0898765431');
    await guest.fill('#guest_email', GUEST_MAIL);
    await guest.check('input[name=accept]');
    await Promise.all([guest.waitForURL(/\/stay\/booking\/\d+\?/), guest.getByRole('button', { name: 'จองและไปหน้าชำระเงิน' }).click()]);
    check('the QR asks for the discounted amount', (await guest.locator('img[alt^="QR PromptPay สำหรับชำระ"]').getAttribute('src')) === (await promptPayQr(PAY_ID, 1296)));
    check('the payment page shows the saving', (await body(guest)).includes('1600') && (await body(guest)).includes('โค้ด SMOKEPUB'));
    await shot(guest, 'price-07-public-pay');
    await staff.goto(`${base}/admin/pricing`);
    check('the pricing page counts the coupon uses', (await seen(staff, 'โค้ดส่วนลด (2)')) && (await staff.locator('tr:has-text("SMOKEPUB") td').nth(3).innerText()).trim() === '1');

    // Switching things off
    await Promise.all([staff.waitForURL(/ok=/), staff.locator('tr:has-text("SMOKE ลด 10%") button:has-text("ปิด")').click()]);
    check('the promotion is switched off', staff.url().includes('ok='));
    await guest.goto(`${base}/stay/${slug}?${stay}&guests=1`);
    check('without the promotion the visitor pays 1600', (await guestRoom.locator('.text-price').innerText()).replace(/,/g, '').includes('1600') && (await guestRoom.locator('s').count()) === 0);
    await staff.goto(roomPath);
    for (const dayKey of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) await staff.fill(`#cost_${dayKey}`, '');
    await submit(staff, 'บันทึกราคาทุน');
    await guest.reload();
    check('without a cost the stored selling price is back', Number(((await guestRoom.locator('.text-price').innerText()).match(/[\d,]+/) ?? ['0'])[0].replace(/,/g, '')) === before);
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
