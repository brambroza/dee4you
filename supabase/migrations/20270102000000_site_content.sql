-- Content of the public site that staff edit in the back office:
-- the questions page (/stay/faq) and the contact page (/stay/contact).
-- The server reads and writes both with the service role after checking the
-- caller; signed-in staff may read them directly, nobody else.

-- ---------------------------------------------------------------------------
-- Questions and answers
-- ---------------------------------------------------------------------------
create table public.faq_items (
  id         bigint generated always as identity primary key,
  question   text not null check (char_length(btrim(question)) between 1 and 300),
  answer     text not null check (char_length(btrim(answer)) between 1 and 2000),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index faq_items_order_idx on public.faq_items (sort_order, id);

-- The questions that were on the landing page.
insert into public.faq_items (question, answer, sort_order) values
  ('โรงแรมเซล หรือโรงแรมพนักงานขาย คืออะไร', 'คือที่พักสำหรับเซลและพนักงานขายที่ต้องเดินทางพบลูกค้าหรือเยี่ยมร้านค้าในต่างจังหวัด เน้นราคาที่ชัดเจน จองได้เร็ว และมีเอกสารสำหรับเบิกค่าที่พักกับบริษัท', 10),
  ('ไม่ได้เป็นพนักงานของบริษัทที่ใช้ระบบ จองได้ไหม', 'จองได้ บุคคลทั่วไปจองโดยไม่ต้องสมัครสมาชิก ใช้ชื่อ เบอร์โทร และอีเมล แล้วชำระผ่าน PromptPay', 20),
  ('ขอใบกำกับภาษีได้หรือไม่', 'ได้ เลือกขอใบกำกับภาษีตอนจอง แล้วกรอกชื่อ เลขประจำตัวผู้เสียภาษี 13 หลัก และที่อยู่ เอกสารจะออกเมื่อเจ้าหน้าที่ยืนยันการชำระเงิน', 30),
  ('ราคาที่แสดงรวมภาษีมูลค่าเพิ่มแล้วหรือยัง', 'รวมแล้ว ราคาที่แสดงเป็นราคาต่อห้องต่อคืนรวม VAT', 40),
  ('จองแล้วได้ห้องทันทีหรือไม่', 'ระบบกันห้องไว้ให้ตามเวลาที่กำหนดเพื่อรอชำระเงิน เมื่อแนบสลิปและเจ้าหน้าที่ตรวจยอดแล้ว การจองจึงได้รับการยืนยัน', 50),
  ('บริษัทอยากให้ทีมขายใช้ระบบ ต้องทำอย่างไร', 'พนักงานของบริษัทที่มีบัญชีแล้วเข้าสู่ระบบด้วยอีเมลของบริษัท แอดมินของบริษัทจัดกลุ่มพนักงานและกำหนดวงเงินค่าที่พักได้เอง', 60);

-- ---------------------------------------------------------------------------
-- Contact details: one row
-- ---------------------------------------------------------------------------
create table public.contact_settings (
  id         boolean primary key default true check (id),
  intro      text not null default '' check (char_length(intro) <= 500),
  phone      text not null default '' check (phone ~ '^[0-9+() -]{0,30}$'),
  email      text not null default '' check (char_length(email) <= 200 and email ~ '^([^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+)?$'),
  line_id    text not null default '' check (line_id ~ '^@?[A-Za-z0-9._-]{0,40}$'),
  facebook   text not null default '' check (char_length(facebook) <= 300 and facebook ~ '^(https://.+)?$'),
  address    text not null default '' check (char_length(address) <= 500),
  hours      text not null default '' check (char_length(hours) <= 200),
  map_url    text not null default '' check (char_length(map_url) <= 500 and map_url ~ '^(https://.+)?$'),
  updated_at timestamptz not null default now()
);
insert into public.contact_settings (id) values (true);

-- ---------------------------------------------------------------------------
-- Access: staff read; writes go through the server with the service role
-- ---------------------------------------------------------------------------
alter table public.faq_items enable row level security;
alter table public.contact_settings enable row level security;
create policy faq_items_staff_read on public.faq_items for select to authenticated
  using ((select public.current_staff_id()) is not null);
create policy contact_settings_staff_read on public.contact_settings for select to authenticated
  using ((select public.current_staff_id()) is not null);
revoke all on table public.faq_items, public.contact_settings from anon, authenticated;
grant select on table public.faq_items, public.contact_settings to authenticated;
grant all on table public.faq_items, public.contact_settings to service_role;
