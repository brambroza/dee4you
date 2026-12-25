/**
 * Thai text for the error and success codes used in redirects and returned
 * by database functions.
 */
const MESSAGES: Record<string, string> = {
  'booking/not-a-member': 'บัญชีนี้ไม่มีสิทธิ์จองห้อง',
  'booking/no-group': 'บัญชีของคุณยังไม่ได้อยู่ในกลุ่ม กรุณาติดต่อแอดมินบริษัท',
  'booking/invalid-input': 'ข้อมูลการจองไม่ถูกต้อง',
  'booking/invalid-dates': 'วันที่เข้าพักไม่ถูกต้อง เลือกได้ตั้งแต่วันนี้ และไม่เกิน 30 คืน',
  'booking/guest-name-required': 'กรุณากรอกชื่อผู้เข้าพัก',
  'booking/room-unavailable': 'ห้องนี้ปิดการขายแล้ว',
  'booking/province-not-allowed': 'กลุ่มของคุณไม่ได้รับอนุญาตให้พักในจังหวัดนี้',
  'booking/no-price': 'ห้องนี้ยังไม่ได้กำหนดราคา',
  'coupon/not-found': 'ไม่พบโค้ดส่วนลดนี้ หรือโค้ดถูกปิดใช้งาน',
  'coupon/expired': 'โค้ดส่วนลดนี้ยังไม่เริ่มใช้หรือหมดอายุแล้ว',
  'coupon/wrong-channel': 'โค้ดส่วนลดนี้ใช้กับช่องทางการจองนี้ไม่ได้',
  'coupon/min-total': 'ยอดจองยังไม่ถึงขั้นต่ำของโค้ดส่วนลดนี้',
  'coupon/used-up': 'โค้ดส่วนลดนี้ถูกใช้ครบจำนวนแล้ว',
  'coupon/invalid-code': 'โค้ดส่วนลดใช้ตัวอักษรอังกฤษและตัวเลข 4 ถึง 20 ตัว',
  'coupon/duplicate': 'มีโค้ดนี้อยู่แล้ว',
  'price/invalid-input': 'ข้อมูลราคาไม่ถูกต้อง ตรวจชนิด (บาทหรือ %) จำนวน และช่วงวันที่',
  'price/not-found': 'ไม่พบรายการนี้',
  'hotel/not-hotel': 'บัญชีนี้ไม่ใช่บัญชีของโรงแรม',
  'hotel/room-not-found': 'ไม่พบห้องนี้ในโรงแรมของคุณ',
  'cost/invalid-input': 'ราคาทุนไม่ถูกต้อง กรอกเป็นจำนวนเต็มบาท ช่วงวันต้องยังไม่ผ่านไปและยาวไม่เกิน 1 ปี และต้องมีอย่างน้อย 1 วันที่มีราคา',
  'cost/overlap': 'ช่วงวันนี้ซ้อนกับราคาทุนตามช่วงวันที่มีอยู่แล้ว',
  'cost/not-found': 'ไม่พบราคาทุนช่วงนี้',
  'block/not-found': 'ไม่พบรายการปิดห้องนี้',
  'hotel-user/invalid-input': 'กรอกอีเมลและชื่อให้ถูกต้อง',
  'hotel-user/email-taken': 'อีเมลนี้มีบัญชีในระบบอยู่แล้ว (โรงแรม พนักงานบริษัท หรือเจ้าหน้าที่)',
  'hotel-user/not-found': 'ไม่พบบัญชีนี้',
  'booking/over-night-quota': 'ราคาห้องเกินโควต้าต่อคืนของคุณ',
  'booking/over-month-quota': 'ยอดจองเกินโควต้าคงเหลือของเดือนนี้',
  'booking/already-booked': 'คุณมีการจองในช่วงวันที่นี้อยู่แล้ว',
  'booking/sold-out': 'ห้องไม่ว่างในช่วงวันที่เลือก',
  'booking/outside-travel-window': 'วันที่เลือกอยู่นอกช่วงวันเดินทางที่บริษัทกำหนดให้คุณ หากเป็นการเดินทางส่วนตัว กรุณาจองผ่านช่องทางบุคคลทั่วไป',
  'nights/invalid-input': 'กรุณาเลือกคืนที่ต้องการยกเลิก',
  'nights/not-cancellable': 'ยกเลิกได้เฉพาะคืนที่ยังมาไม่ถึง',
  'nights/none-left': 'ถ้าต้องการยกเลิกทุกคืน กรุณาใช้ "ยกเลิกการจองนี้"',
  'nights/gap': 'คืนที่เหลือต้องต่อเนื่องกัน ยกเลิกได้จากคืนแรกหรือคืนสุดท้ายเข้ามา',
  'stay/invalid-location': 'ข้อมูลพิกัดไม่ถูกต้อง กรุณาลองใหม่',
  'stay/not-confirmed': 'การจองนี้ยังรอเจ้าหน้าที่ยืนยัน จึงยังเช็คอินไม่ได้',
  'stay/cannot-check-in': 'การจองนี้เช็คอินไม่ได้',
  'stay/too-early': 'ยังไม่ถึงวันเข้าพัก',
  'stay/too-late': 'เลยช่วงเข้าพักของการจองนี้แล้ว กรุณาติดต่อเจ้าหน้าที่',
  'stay/cannot-check-out': 'การจองนี้ยังไม่ได้เช็คอิน หรือเช็คเอาท์ไปแล้ว',
  'booking/not-found': 'ไม่พบการจองนี้',
  'booking/cannot-cancel': 'การจองนี้ยกเลิกเองไม่ได้ กรุณาติดต่อเจ้าหน้าที่',
  'booking/cannot-change': 'เปลี่ยนสถานะการจองนี้ไม่ได้',
  'group/not-company-admin': 'เฉพาะแอดมินบริษัทเท่านั้น',
  'group/invalid-input': 'ข้อมูลกลุ่มไม่ถูกต้อง',
  'group/province-required': 'กรุณาเลือกอย่างน้อย 1 จังหวัด',
  'group/not-found': 'ไม่พบกลุ่มนี้',
  'group/has-members': 'ลบไม่ได้ เพราะยังมีพนักงานอยู่ในกลุ่ม',
  'member/invalid-input': 'ข้อมูลพนักงานไม่ถูกต้อง',
  'member/email-taken': 'อีเมลนี้มีอยู่ในระบบแล้ว',
  'member/not-allowed': 'คุณไม่มีสิทธิ์จัดการพนักงานคนนี้',
  'window/invalid-dates': 'ช่วงวันที่ไม่ถูกต้อง ต้องไม่ย้อนหลัง และยาวไม่เกิน 1 ปี',
  'window/too-many': 'ช่วงวันเดินทางของพนักงานคนนี้เต็มแล้ว (สูงสุด 60 ช่วง) กรุณาลบช่วงเก่าก่อน',
  'block/invalid-input': 'ช่วงวันที่หรือจำนวนห้องที่ปิดไม่ถูกต้อง',
  'member/not-found': 'ไม่พบพนักงานนี้',
  'staff/not-staff': 'เฉพาะเจ้าหน้าที่ระบบเท่านั้น',
  'room/invalid-input': 'ข้อมูลห้องหรือราคาไม่ถูกต้อง',
  'room/not-found': 'ไม่พบห้องนี้',
  'rate/invalid-input': 'ช่วงวันที่หรือราคาไม่ถูกต้อง',
  'rate/overlap': 'ช่วงวันที่นี้ซ้อนกับช่วงราคาอื่นของห้องนี้',
  'staff/invalid-input': 'ข้อมูลเจ้าหน้าที่ไม่ถูกต้อง',
  'staff/email-taken': 'อีเมลนี้เป็นเจ้าหน้าที่อยู่แล้ว',
  'staff/self': 'ปิดบัญชีของตัวเองไม่ได้',
  'hotel/invalid-input': 'ข้อมูลโรงแรมไม่ถูกต้อง',
  'hotel/slug-taken': 'ชื่อย่อ (slug) นี้ถูกใช้แล้ว',
  'company/invalid-input': 'ข้อมูลบริษัทไม่ถูกต้อง',
  'image/invalid': 'ไฟล์รูปไม่ถูกต้อง รองรับ JPG PNG WebP ขนาดไม่เกิน 10 MB',
  'auth/invalid-login': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  'auth/legacy-unusable': 'รหัสผ่านเดิมสั้นเกินไปสำหรับระบบใหม่ กรุณากด "ลืมรหัสผ่าน" เพื่อตั้งรหัสใหม่',
  'auth/invalid-link': 'ลิงก์หมดอายุหรือถูกใช้ไปแล้ว กรุณาขอลิงก์ใหม่',
  'auth/weak-password': 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร และตรงกันทั้งสองช่อง',
  'auth/same-password': 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม',
  'auth/rate-limited': 'ขอลิงก์ถี่เกินไป กรุณารอสักครู่แล้วลองใหม่',
  'auth/wrong-current': 'รหัสผ่านปัจจุบันไม่ถูกต้อง',
  'no-access': 'บัญชีนี้ยังไม่มีสิทธิ์ใช้งานระบบ',
  'notify/invalid-input': 'ข้อมูลการแจ้งเตือนไม่ถูกต้อง กรุณาตรวจอีเมล เบอร์มือถือ และความยาวข้อความ',
  'notify/invalid-provider': 'ข้อมูลผู้ให้บริการไม่ถูกต้อง ชื่อเซิร์ฟเวอร์และอีเมลผู้ส่งต้องกรอกคู่กัน พอร์ตที่ใช้ได้คือ 25 465 587 2525',
  'notify/invalid-recipient': 'อีเมลหรือเบอร์มือถือสำหรับทดสอบไม่ถูกต้อง',
  'notify/test-failed': 'ส่งทดสอบไม่สำเร็จ ดูเหตุผลได้ที่ประวัติการส่ง',
  'notify/resend-failed': 'ส่งซ้ำไม่สำเร็จ ดูเหตุผลได้ที่ประวัติการส่ง',
  'public/not-open': 'ยังไม่เปิดรับจองสำหรับบุคคลทั่วไป กรุณาติดต่อเจ้าหน้าที่',
  'public/invalid-input': 'ข้อมูลไม่ครบหรือไม่ถูกต้อง กรุณาตรวจชื่อ เบอร์มือถือ อีเมล และช่องยอมรับเงื่อนไข',
  'public/invalid-tax': 'ข้อมูลใบกำกับภาษีไม่ครบ กรุณากรอกชื่อ เลขประจำตัวผู้เสียภาษี 13 หลัก และที่อยู่',
  'public/too-many-open': 'คุณมีการจองที่ยังไม่ชำระเงินอยู่ 3 รายการแล้ว กรุณาชำระหรือยกเลิกรายการเดิมก่อน',
  'public/cannot-cancel': 'การจองนี้ยกเลิกเองไม่ได้แล้ว กรุณาติดต่อเจ้าหน้าที่',
  'public/captcha': 'ยืนยันว่าไม่ใช่โปรแกรมอัตโนมัติไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
  'public/rate-limited': 'ทำรายการถี่เกินไป กรุณารอสักครู่แล้วลองใหม่',
  'public/not-found': 'ไม่พบการจองตามข้อมูลที่กรอก กรุณาตรวจเลขที่จองและเบอร์โทรหรืออีเมล',
  'payment/invalid-slip': 'ไฟล์สลิปไม่ถูกต้อง รองรับรูป JPG PNG WebP ขนาดไม่เกิน 8 MB',
  'payment/closed': 'รายการนี้ปิดการชำระเงินแล้ว',
  'payment/too-many-slips': 'แนบสลิปครบจำนวนครั้งที่กำหนดแล้ว กรุณาติดต่อเจ้าหน้าที่',
  'payment/not-paid': 'การจองนี้ยังไม่ได้รับชำระเงิน ให้ยืนยันจากส่วนการชำระเงิน',
  'payment/invalid-settings': 'ข้อมูลรับชำระไม่ถูกต้อง พร้อมเพย์ต้องเป็นเบอร์มือถือ 10 หลัก เลขผู้เสียภาษี 13 หลัก หรือ e-Wallet 15 หลัก',
  unknown: 'เกิดข้อผิดพลาด กรุณาลองใหม่',
  'ok/public-booked': 'จองแล้ว กรุณาชำระเงินภายในเวลาที่กำหนดเพื่อยืนยันห้อง',
  'ok/slip-sent': 'ได้รับสลิปแล้ว เจ้าหน้าที่จะตรวจและยืนยันให้ทางอีเมล',
  'ok/payment-approved': 'รับชำระเงินและยืนยันการจองแล้ว',
  'ok/payment-rejected': 'แจ้งลูกค้าให้แนบสลิปใหม่แล้ว',
  'ok/refunded': 'บันทึกว่าคืนเงินแล้ว',
  'ok/test-sent': 'ส่งข้อความทดสอบแล้ว',
  'ok/resent': 'ส่งซ้ำแล้ว',
  'ok/template-reset': 'คืนข้อความเป็นค่าเริ่มต้นแล้ว',
  'tax/not-ready': 'ยังออกใบกำกับภาษีไม่ได้ กรุณากรอกข้อมูลผู้ขายในหน้าใบกำกับภาษีให้ครบก่อน',
  'tax/not-paid': 'ออกใบกำกับภาษีได้เฉพาะการจองที่รับชำระเงินแล้ว',
  'tax/no-buyer': 'ยังไม่มีข้อมูลผู้ซื้อสำหรับใบกำกับภาษี กรุณากรอกชื่อ เลขประจำตัวผู้เสียภาษี และที่อยู่',
  'tax/already-issued': 'การจองนี้มีใบกำกับภาษีที่ยังมีผลอยู่แล้ว ถ้าต้องการแก้ไขให้ออกใบลดหนี้เต็มจำนวนก่อน',
  'tax/invalid-amount': 'ยอดใบลดหนี้ต้องมากกว่า 0 และไม่เกินยอดคงเหลือของใบกำกับภาษี',
  'tax/invalid-input': 'ข้อมูลไม่ถูกต้อง กรุณาตรวจเลขประจำตัวผู้เสียภาษี 13 หลัก และกรอกช่องที่จำเป็นให้ครบ',
  'tax/not-found': 'ไม่พบเอกสารนี้',
  'tax/immutable': 'เอกสารที่ออกแล้วแก้ไขหรือลบไม่ได้ ให้ออกใบลดหนี้แทน',
  'ok/tax-issued': 'ออกใบกำกับภาษีแล้ว',
  'ok/credit-issued': 'ออกใบลดหนี้แล้ว',
  'content/invalid-faq': 'ข้อมูลคำถามไม่ถูกต้อง ต้องมีคำถามไม่เกิน 300 ตัวอักษร คำตอบไม่เกิน 2,000 ตัวอักษร และลำดับ 0 ถึง 9999',
  'content/invalid-contact': 'ข้อมูลติดต่อไม่ถูกต้อง ตรวจเบอร์โทร อีเมล LINE ID และลิงก์ (ต้องขึ้นต้นด้วย https://)',
  'profile/invalid': 'ข้อมูลส่วนตัวไม่ถูกต้อง ต้องมีชื่อ และเบอร์โทรใช้ได้เฉพาะตัวเลข เว้นวรรค ขีด วงเล็บ และ +',
  'profile/invalid-tax': 'ข้อมูลใบกำกับภาษีไม่ครบหรือไม่ถูกต้อง ต้องมีชื่อ เลขประจำตัวผู้เสียภาษี 13 หลักที่ถูกต้อง และที่อยู่ หรือเว้นว่างทุกช่องเพื่อลบข้อมูล',
  'ok/saved': 'บันทึกแล้ว',
  'ok/invited': 'ส่งอีเมลคำเชิญแล้ว',
  'ok/link-sent': 'ถ้าอีเมลนี้มีสิทธิ์ใช้งาน ระบบได้ส่งลิงก์ตั้งรหัสผ่านไปให้แล้ว',
  'ok/booked': 'ส่งคำขอจองแล้ว รอเจ้าหน้าที่ยืนยัน',
  'ok/checked-in': 'เช็คอินแล้ว ขอให้พักผ่อนอย่างมีความสุข',
  'ok/checked-out': 'เช็คเอาท์แล้ว ขอบคุณที่ใช้บริการ',
  'ok/nights-cancelled': 'ยกเลิกคืนที่เลือกแล้ว โควต้าคืนให้ทันที',
  'ok/cancelled': 'ยกเลิกการจองแล้ว',
  'ok/status-changed': 'เปลี่ยนสถานะแล้ว',
  'ok/deleted': 'ลบแล้ว',
  'ok/password-set': 'ตั้งรหัสผ่านแล้ว',
  'ok/password-changed': 'เปลี่ยนรหัสผ่านแล้ว อุปกรณ์อื่นที่เข้าสู่ระบบไว้ถูกออกจากระบบ',
};

/**
 * Thai message for a code.
 * @param code code from a redirect or a database error message
 * @returns Thai text; a general error text for an unknown code
 */
export function messageFor(code: string | null | undefined): string {
  return (code && MESSAGES[code]) || (MESSAGES.unknown as string);
}

/**
 * Extract a known code from a database error message.
 * @param message error message, for example "booking/sold-out"
 * @returns the code when it is known, otherwise "unknown"
 */
export function codeFromError(message: string | null | undefined): string {
  const code = (message ?? '').trim();
  return code in MESSAGES && !code.startsWith('ok/') ? code : 'unknown';
}

/**
 * Tell whether a code is a success message.
 * @param code code from a redirect
 * @returns true for "ok/..." codes
 */
export function isOk(code: string | null | undefined): boolean {
  return typeof code === 'string' && code.startsWith('ok/') && code in MESSAGES;
}
