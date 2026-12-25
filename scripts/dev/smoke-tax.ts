/**
 * Browser smoke test of tax invoices and credit notes: staff fill in the
 * seller, accept payments of public bookings, issue and correct documents;
 * the guest opens the documents from the booking link.
 *
 * Local database only. The wrapper makes two unpaid public bookings that ask
 * for a tax invoice, removes earlier test rows and passes:
 *   SMOKE_URL, DEV_PASSWORD, SMOKE_STAFF, SMOKE_MEMBER, TAX_A, TAX_B (booking
 *   ids), TAX_TOKEN_B, TAX_TOTAL (price of each booking), SMOKE_OUT (optional)
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';
import { bahtText, money, splitVat } from '../../lib/tax';

const base = process.env.SMOKE_URL ?? 'http://localhost:3101';
const out = process.env.SMOKE_OUT ?? '';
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
 * Text of the page body as shown, thousands separators kept.
 * @param page page to read
 * @returns visible text
 */
async function raw(page: Page): Promise<string> {
  await page.waitForFunction(() => !document.body.innerText.includes('กำลังโหลด'), undefined, { timeout: 15_000 }).catch(() => undefined);
  return page.locator('body').innerText();
}

/**
 * Run every check.
 */
async function main(): Promise<void> {
  const a = need('TAX_A');
  const b = need('TAX_B');
  const tokenB = need('TAX_TOKEN_B');
  const total = Number(need('TAX_TOTAL'));
  const parts = splitVat(total, 7);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const staff = await signIn(browser, need('SMOKE_STAFF'), 1280);

    // 1. Seller not filled in yet.
    await staff.goto(`${base}/admin/tax`);
    check('the tax page says the seller is missing', await seen(staff, 'ยังไม่ได้กรอกข้อมูลผู้ขาย'));
    check('the top bar links to the tax page', (await staff.locator('a[href="/admin/tax"]').count()) > 0);
    await staff.goto(`${base}/admin/bookings/${a}`);
    check('booking A shows the invoice comes with the payment', await seen(staff, 'ออกเมื่อรับชำระ'));
    await submit(staff, 'รับชำระแล้ว ยืนยันการจอง');
    check('the payment is accepted without seller details', decodeURIComponent(staff.url()).includes('ok=ok/payment-approved'));
    check('booking A waits for its invoice', (await seen(staff, 'รอออกเอกสาร')) && (await seen(staff, /ยังไม่ได้กรอกข้อมูลผู้ขาย จึงยังออกเอกสารไม่ได้/)));
    check('no issue button without a seller', (await staff.getByRole('button', { name: 'ออกใบกำกับภาษี', exact: true }).count()) === 0);

    // 2. Seller details.
    await staff.goto(`${base}/admin/tax`);
    await staff.fill('#seller_name', 'บริษัท สโมค เทสต์ จำกัด');
    await staff.fill('#seller_tax_id', '12345');
    await staff.fill('#seller_address', '99 ถนนทดสอบ แขวงทดสอบ เขตทดสอบ กรุงเทพฯ 10110');
    await submit(staff, 'บันทึกข้อมูลผู้ขาย');
    check('a short tax id is refused', decodeURIComponent(staff.url()).includes('error=tax/invalid-input'));
    await staff.fill('#seller_name', 'บริษัท สโมค เทสต์ จำกัด');
    await staff.fill('#seller_tax_id', '0-1055-61000-00-1');
    await staff.fill('#seller_address', '99 ถนนทดสอบ แขวงทดสอบ เขตทดสอบ กรุงเทพฯ 10110');
    await staff.fill('#seller_phone', '02-000-0000');
    await submit(staff, 'บันทึกข้อมูลผู้ขาย');
    check('the seller is saved', decodeURIComponent(staff.url()).includes('ok=ok/saved') && (await seen(staff, 'พร้อมออกเอกสาร')));
    check('the tax id is stored as 13 digits', (await staff.inputValue('#seller_tax_id')) === '0105561000001');
    await audit(staff, 'admin tax page');

    // 3. Issue by hand for booking A.
    await staff.goto(`${base}/admin/bookings/${a}`);
    await submit(staff, 'ออกใบกำกับภาษี');
    check('the invoice of A is issued', decodeURIComponent(staff.url()).includes('ok=ok/tax-issued') && (await seen(staff, 'ออกแล้ว')));
    const firstNumber = (await staff.locator('#tax a[href^="/admin/tax/"]').first().innerText()).trim();
    check(`the number has prefix, year and six digits (${firstNumber})`, /^INV20\d\d-\d{6}$/.test(firstNumber));
    await audit(staff, 'admin booking page with the tax card');
    await shot(staff, 'tax-booking-card');
    await staff.locator('#tax a[href^="/admin/tax/"]').first().click();
    await staff.waitForURL(/\/admin\/tax\/\d+$/);
    const invoiceText = await raw(staff);
    check('the document is a receipt and tax invoice', invoiceText.includes('ใบเสร็จรับเงิน / ใบกำกับภาษี') && invoiceText.includes(firstNumber));
    check('it shows seller and buyer with their tax ids', invoiceText.includes('บริษัท สโมค เทสต์ จำกัด') && invoiceText.includes('0-1055-61000-00-1') && invoiceText.includes('บริษัท ผู้ซื้อ สโมค จำกัด') && invoiceText.includes('0-1055-00000-00-1'));
    check('value, VAT and total are split out', invoiceText.includes(money(parts.net)) && invoiceText.includes(money(parts.vat)) && invoiceText.includes(money(total)));
    check('the total is written in words', invoiceText.includes(bahtText(total)));
    await audit(staff, 'tax invoice');
    await shot(staff, 'tax-invoice');
    await staff.emulateMedia({ media: 'print' });
    check('print: the top bar and the buttons are hidden', !(await staff.locator('header.bg-sky').first().isVisible()) && !(await staff.getByRole('button', { name: 'พิมพ์ / บันทึกเป็น PDF' }).isVisible()));
    await staff.emulateMedia({ media: 'screen' });

    // 4. Booking B: the invoice comes with the payment.
    await staff.goto(`${base}/admin/bookings/${b}`);
    await submit(staff, 'รับชำระแล้ว ยืนยันการจอง');
    check('accepting the payment of B issues its invoice', decodeURIComponent(staff.url()).includes('ok=ok/payment-approved') && (await staff.locator('#tax a[href^="/admin/tax/"]').count()) === 1);
    const secondNumber = (await staff.locator('#tax a[href^="/admin/tax/"]').first().innerText()).trim();
    check(`numbers run on (${secondNumber})`, Number(secondNumber.slice(-6)) === Number(firstNumber.slice(-6)) + 1);

    // 5. The guest opens the document from the booking link.
    const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'th-TH' });
    const guest = await guestContext.newPage();
    guest.on('pageerror', (error) => check(`no page error (${error.message})`, false));
    await guest.goto(`${base}/stay/booking/${b}?t=${tokenB}`);
    check('the guest sees the document on the booking page', await seen(guest, `ใบกำกับภาษี ${secondNumber}`));
    await Promise.all([guest.waitForURL(/\/tax\/\d+\?t=/), guest.getByRole('link', { name: `ใบกำกับภาษี ${secondNumber}` }).click()]);
    const guestDocUrl = guest.url();
    const guestText = await raw(guest);
    check('the guest reads the invoice', guestText.includes('ใบเสร็จรับเงิน / ใบกำกับภาษี') && guestText.includes(secondNumber) && guestText.includes(money(total)));
    check('phone: the document does not scroll sideways', await guest.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await audit(guest, 'guest tax invoice on a phone');
    await shot(guest, 'tax-invoice-guest');
    const docId = /\/tax\/(\d+)\?/.exec(guestDocUrl)?.[1] ?? '';
    const wrongToken = await guest.goto(`${base}/stay/booking/${b}/tax/${docId}?t=${'0'.repeat(64)}`);
    check('a wrong token finds nothing', wrongToken?.status() === 404);
    const otherDoc = await guest.goto(`${base}/stay/booking/${b}/tax/${Number(docId) - 1}?t=${tokenB}`);
    check('the document of another booking is not shown', otherDoc?.status() === 404);
    const anonymous = await guest.goto(`${base}/admin/tax/${docId}`);
    check('the staff document page asks for a sign-in', new URL(guest.url()).pathname === '/login' && anonymous !== null);

    // 6. Partial credit note on B.
    await staff.goto(`${base}/admin/bookings/${b}`);
    await staff.locator('#tax input[name="amount"]').fill('100');
    await staff.locator('#tax input[name="reason"]').fill('ลดราคาให้ลูกค้า smoke');
    await submit(staff, 'ออกใบลดหนี้');
    check('the credit note is issued', decodeURIComponent(staff.url()).includes('ok=ok/credit-issued'));
    check('the invoice shows what is left', (await body(staff)).includes(`คงเหลือหลังลดหนี้ ${total - 100} บาท`));
    await staff.locator('#tax a[href^="/admin/tax/"]').nth(1).click();
    await staff.waitForURL(/\/admin\/tax\/\d+$/);
    const creditText = await raw(staff);
    const creditParts = splitVat(100, 7);
    check('the credit note names its invoice and reason', creditText.includes('ใบลดหนี้') && creditText.includes(`อ้างถึงใบกำกับภาษีเลขที่ ${secondNumber}`) && creditText.includes('ลดราคาให้ลูกค้า smoke'));
    check('it shows old value, right value, difference and VAT', creditText.includes(money(parts.net)) && creditText.includes(money(Math.round((parts.net - creditParts.net) * 100) / 100)) && creditText.includes(money(creditParts.net)) && creditText.includes(money(creditParts.vat)));
    check('credit notes have their own numbers', /CN20\d\d-\d{6}/.test(creditText));
    await audit(staff, 'credit note');
    await shot(staff, 'tax-credit-note');

    // 7. Wrong buyer on A: full credit, fix the buyer, new invoice.
    await staff.goto(`${base}/admin/bookings/${a}`);
    check('no second invoice while the first stands', (await staff.getByRole('button', { name: 'ออกใบกำกับภาษี', exact: true }).count()) === 0);
    await staff.locator('#tax input[name="reason"]').fill('ข้อมูลผู้ซื้อผิด smoke');
    await submit(staff, 'ออกใบลดหนี้');
    check('the full credit note is issued', decodeURIComponent(staff.url()).includes('ok=ok/credit-issued') && (await seen(staff, 'รอออกเอกสาร')));
    await staff.fill('#tax_name', 'บริษัท ผู้ซื้อ สโมค (แก้ไข) จำกัด');
    await staff.fill('#tax_id', '123');
    await submit(staff, 'บันทึกข้อมูลผู้ซื้อ');
    check('a short buyer tax id is refused', decodeURIComponent(staff.url()).includes('error=tax/invalid-input'));
    await staff.fill('#tax_name', 'บริษัท ผู้ซื้อ สโมค (แก้ไข) จำกัด');
    await submit(staff, 'บันทึกข้อมูลผู้ซื้อ');
    check('the buyer is saved', decodeURIComponent(staff.url()).includes('ok=ok/saved'));
    await submit(staff, 'ออกใบกำกับภาษี');
    check('the new invoice is issued', decodeURIComponent(staff.url()).includes('ok=ok/tax-issued') && (await staff.locator('#tax a[href^="/admin/tax/"]').count()) === 3);
    await staff.locator('#tax a[href^="/admin/tax/"]').nth(2).click();
    await staff.waitForURL(/\/admin\/tax\/\d+$/);
    check('the new invoice has the corrected buyer', (await raw(staff)).includes('บริษัท ผู้ซื้อ สโมค (แก้ไข) จำกัด'));

    // 8. Monthly list.
    await staff.goto(`${base}/admin/tax`);
    const list = await raw(staff);
    check('the month lists five documents', /\(5\)/.test(list) && list.includes(firstNumber) && list.includes(secondNumber));
    check('the month total is invoices minus credit notes', list.includes(money(total * 2 - 100)) && list.includes(money(-total)));
    check('the month VAT adds up', list.includes(money(Math.round((parts.vat * 2 - creditParts.vat) * 100) / 100)));
    await audit(staff, 'admin tax page with documents');
    await shot(staff, 'tax-list');
    await staff.goto(`${base}/admin/tax?month=2020-01`);
    check('an empty month says so', await seen(staff, 'ไม่มีเอกสารที่ออกในเดือนนี้'));

    // 9. A member stays out.
    const member = await signIn(browser, need('SMOKE_MEMBER'), 1280);
    await member.goto(`${base}/admin/tax`);
    check('a member cannot open the tax page', !new URL(member.url()).pathname.startsWith('/admin'));
    await member.goto(`${base}/admin/tax/${docId}`);
    check('a member cannot open a document', !new URL(member.url()).pathname.startsWith('/admin'));
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
