/**
 * Wording of the public landing page for the search terms "โรงแรมเซล" and
 * "โรงแรมพนักงานขาย". Every statement here describes something the system does.
 */

export const LANDING_TITLE = 'โรงแรมเซล โรงแรมพนักงานขาย จองที่พักสำหรับทีมขายทั่วไทย';
export const LANDING_DESCRIPTION =
  'จองโรงแรมสำหรับเซลและพนักงานขายที่ต้องเดินทางพบลูกค้าต่างจังหวัด ราคารวม VAT ชำระผ่าน PromptPay ขอใบกำกับภาษีเพื่อเบิกบริษัทได้ และมีระบบวงเงินค่าที่พักสำหรับทีมขายขององค์กร';
export const LANDING_KEYWORDS = ['โรงแรมเซล', 'โรงแรมพนักงานขาย', 'ที่พักเซล', 'ที่พักพนักงานขาย', 'โรงแรมสำหรับเซลล์', 'จองโรงแรมบริษัท', 'ที่พักเดินทางพบลูกค้า', 'โรงแรมออกใบกำกับภาษี'];

/** Reasons shown on the landing page; `icon` is a menu icon name. */
export const LANDING_POINTS: { icon: 'tag' | 'receipt' | 'wallet' | 'users'; title: string; text: string }[] = [
  { icon: 'tag', title: 'ราคารวม VAT เห็นยอดจริงตั้งแต่แรก', text: 'ราคาที่แสดงคือราคาต่อห้องต่อคืนรวมภาษีมูลค่าเพิ่มแล้ว เซลวางแผนค่าที่พักของทริปได้ทันที' },
  { icon: 'receipt', title: 'ขอใบกำกับภาษีเพื่อเบิกบริษัท', text: 'กรอกชื่อและเลขประจำตัวผู้เสียภาษีตอนจอง เมื่อยืนยันการชำระแล้วเปิดใบเสร็จรับเงิน / ใบกำกับภาษีได้จากลิงก์การจอง' },
  { icon: 'wallet', title: 'จ่ายง่ายด้วย PromptPay QR', text: 'สแกนจ่ายจากแอปธนาคาร แนบสลิป แล้วรอเจ้าหน้าที่ยืนยันห้องให้ ไม่ต้องสมัครสมาชิก' },
  { icon: 'users', title: 'ระบบสำหรับทีมขายขององค์กร', text: 'บริษัทกำหนดวงเงินต่อคืน วงเงินต่อเดือน และจังหวัดที่พักได้ของพนักงานขายแต่ละกลุ่ม พนักงานเช็คอินและเช็คเอาท์ผ่านมือถือ' },
];

export const LANDING_STEPS: { title: string; text: string }[] = [
  { title: 'ค้นหาโรงแรม', text: 'เลือกจังหวัด วันเข้าพัก และจำนวนผู้เข้าพัก ระบบแสดงเฉพาะที่พักที่มีห้องว่าง' },
  { title: 'จองและชำระเงิน', text: 'กรอกชื่อ เบอร์โทร และอีเมล สแกน PromptPay QR แล้วแนบสลิปภายในเวลาที่กำหนด' },
  { title: 'รับการยืนยัน', text: 'เจ้าหน้าที่ตรวจยอดและยืนยันห้อง ติดตามสถานะและเปิดเอกสารได้จากลิงก์การจอง' },
];

/**
 * Built-in questions. Staff edit the real list in the back office (table
 * faq_items, seeded with these); this copy is shown on /stay/faq only when
 * that table cannot be read.
 */
export const LANDING_FAQ: { question: string; answer: string }[] = [
  {
    question: 'โรงแรมเซล หรือโรงแรมพนักงานขาย คืออะไร',
    answer: 'คือที่พักสำหรับเซลและพนักงานขายที่ต้องเดินทางพบลูกค้าหรือเยี่ยมร้านค้าในต่างจังหวัด เน้นราคาที่ชัดเจน จองได้เร็ว และมีเอกสารสำหรับเบิกค่าที่พักกับบริษัท',
  },
  {
    question: 'ไม่ได้เป็นพนักงานของบริษัทที่ใช้ระบบ จองได้ไหม',
    answer: 'จองได้ บุคคลทั่วไปจองโดยไม่ต้องสมัครสมาชิก ใช้ชื่อ เบอร์โทร และอีเมล แล้วชำระผ่าน PromptPay',
  },
  {
    question: 'ขอใบกำกับภาษีได้หรือไม่',
    answer: 'ได้ เลือกขอใบกำกับภาษีตอนจอง แล้วกรอกชื่อ เลขประจำตัวผู้เสียภาษี 13 หลัก และที่อยู่ เอกสารจะออกเมื่อเจ้าหน้าที่ยืนยันการชำระเงิน',
  },
  {
    question: 'ราคาที่แสดงรวมภาษีมูลค่าเพิ่มแล้วหรือยัง',
    answer: 'รวมแล้ว ราคาที่แสดงเป็นราคาต่อห้องต่อคืนรวม VAT',
  },
  {
    question: 'จองแล้วได้ห้องทันทีหรือไม่',
    answer: 'ระบบกันห้องไว้ให้ตามเวลาที่กำหนดเพื่อรอชำระเงิน เมื่อแนบสลิปและเจ้าหน้าที่ตรวจยอดแล้ว การจองจึงได้รับการยืนยัน',
  },
  {
    question: 'บริษัทอยากให้ทีมขายใช้ระบบ ต้องทำอย่างไร',
    answer: 'พนักงานของบริษัทที่มีบัญชีแล้วเข้าสู่ระบบด้วยอีเมลของบริษัท แอดมินของบริษัทจัดกลุ่มพนักงานและกำหนดวงเงินค่าที่พักได้เอง',
  },
];

/**
 * Structured data of the questions for search engines.
 * @param faq questions and answers
 * @returns JSON text safe to place inside a script element
 */
export function faqJsonLd(faq: { question: string; answer: string }[] = LANDING_FAQ): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
  };
  // "<" must not appear raw inside a script element.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * Whether search engines may index the public pages. Off unless the
 * deployment says so, so a test site never ends up in search results.
 * @param value value of the SITE_INDEXABLE setting
 * @returns true only for "1" or "true"
 */
export function isIndexable(value: string | undefined = process.env.SITE_INDEXABLE): boolean {
  return value === '1' || value === 'true';
}

/**
 * Provinces with the most hotels, for the landing page.
 * @param rows province id of every hotel on sale
 * @param names province names by id
 * @param limit how many to return
 * @returns provinces with their hotel count, most hotels first, ties by name
 */
export function topProvinces(rows: { province_id: number | null }[], names: Map<number, string>, limit = 8): { id: number; name: string; count: number }[] {
  const counts = new Map<number, number>();
  for (const row of rows) {
    if (row.province_id !== null && names.has(row.province_id)) counts.set(row.province_id, (counts.get(row.province_id) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ id, name: names.get(id) as string, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'th'))
    .slice(0, limit);
}
