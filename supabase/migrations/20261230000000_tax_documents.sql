-- Tax invoices and credit notes for public bookings.
--
-- The company that runs the system is the seller. A tax invoice (combined with
-- the receipt) is issued automatically when staff accept a payment, for public
-- bookings that asked for one. Documents are never changed or deleted: a
-- mistake or a refund is corrected with a credit note. Numbers run without
-- gaps per kind and year. Prices include VAT, so VAT is taken out of the total.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.tax_settings (
  id             boolean primary key default true check (id),
  seller_name    text not null default '' check (char_length(seller_name) <= 200),
  seller_tax_id  text not null default '' check (seller_tax_id ~ '^([0-9]{13})?$'),
  seller_branch  text not null default 'สำนักงานใหญ่' check (char_length(seller_branch) between 1 and 100),
  seller_address text not null default '' check (char_length(seller_address) <= 500),
  seller_phone   text not null default '' check (char_length(seller_phone) <= 50),
  vat_rate       numeric(4,2) not null default 7 check (vat_rate between 0 and 30),
  invoice_prefix text not null default 'INV' check (invoice_prefix ~ '^[A-Z]{1,6}$'),
  credit_prefix  text not null default 'CN' check (credit_prefix ~ '^[A-Z]{1,6}$'),
  updated_at     timestamptz not null default now(),
  constraint tax_settings_prefix_check check (invoice_prefix <> credit_prefix)
);
insert into public.tax_settings (id) values (true);

-- Last number used per kind and year. Touched only by the issuing functions.
create table public.tax_counters (
  kind     text not null check (kind in ('invoice', 'credit')),
  year     integer not null check (year between 2000 and 2999),
  last_seq integer not null check (last_seq > 0),
  primary key (kind, year)
);

create table public.tax_documents (
  id             bigint generated always as identity primary key,
  kind           text not null check (kind in ('invoice', 'credit')),
  number         text not null unique,
  year           integer not null,
  seq            integer not null check (seq > 0),
  booking_id     bigint not null references public.bookings (id) on delete restrict,
  ref_id         bigint references public.tax_documents (id) on delete restrict,
  issue_date     date not null,
  issued_at      timestamptz not null default now(),
  issued_by      text not null default '',
  seller_name    text not null,
  seller_tax_id  text not null check (seller_tax_id ~ '^[0-9]{13}$'),
  seller_branch  text not null,
  seller_address text not null,
  seller_phone   text not null default '',
  buyer_name     text not null,
  buyer_tax_id   text not null check (buyer_tax_id ~ '^[0-9]{13}$'),
  buyer_branch   text,
  buyer_address  text not null,
  description    text not null,
  vat_rate       numeric(4,2) not null,
  total          integer not null check (total > 0),
  vat            numeric(12,2) not null check (vat >= 0),
  net            numeric(12,2) not null check (net >= 0),
  reason         text check (char_length(reason) <= 300),
  constraint tax_documents_seq_key unique (kind, year, seq),
  constraint tax_documents_sum_check check (net + vat = total),
  -- A credit note always points at its invoice and says why.
  constraint tax_documents_credit_check check ((kind = 'credit') = (ref_id is not null) and (kind = 'invoice' or reason is not null))
);
create index tax_documents_booking_idx on public.tax_documents (booking_id);
create index tax_documents_ref_idx on public.tax_documents (ref_id);
create index tax_documents_date_idx on public.tax_documents (issue_date);

-- Issued documents stay as they are.
create function public.tax_documents_frozen()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'tax/immutable';
end;
$$;
revoke all on function public.tax_documents_frozen() from public, anon, authenticated;
create trigger tax_documents_frozen before update or delete on public.tax_documents
  for each row execute function public.tax_documents_frozen();
create trigger tax_documents_no_truncate before truncate on public.tax_documents
  for each statement execute function public.tax_documents_frozen();

alter table public.tax_settings enable row level security;
alter table public.tax_counters enable row level security;
alter table public.tax_documents enable row level security;
create policy tax_settings_staff_read on public.tax_settings for select to authenticated
  using ((select public.current_staff_id()) is not null);
create policy tax_documents_staff_read on public.tax_documents for select to authenticated
  using ((select public.current_staff_id()) is not null);
grant select on table public.tax_settings, public.tax_documents to authenticated;
revoke all on table public.tax_counters from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- Amount of an invoice not yet taken back by credit notes.
create function public.tax_invoice_remaining(p_invoice_id bigint)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select d.total - coalesce((select sum(c.total) from public.tax_documents c where c.ref_id = d.id), 0)::integer
    from public.tax_documents d
   where d.id = p_invoice_id and d.kind = 'invoice';
$$;
revoke all on function public.tax_invoice_remaining(bigint) from public, anon;
grant execute on function public.tax_invoice_remaining(bigint) to authenticated, service_role;

-- Why a tax invoice cannot be issued for a booking now; null when it can.
create function public.tax_invoice_blocker(p_booking_id bigint)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_row      public.public_bookings;
  v_settings public.tax_settings;
begin
  select * into v_row from public.public_bookings where booking_id = p_booking_id;
  if not found then
    return 'booking/not-found';
  end if;
  if v_row.payment_status <> 'paid' then
    return 'tax/not-paid';
  end if;
  if not v_row.want_tax_invoice or nullif(btrim(coalesce(v_row.tax_name, '')), '') is null
     or v_row.tax_id is null or nullif(btrim(coalesce(v_row.tax_address, '')), '') is null then
    return 'tax/no-buyer';
  end if;
  select * into v_settings from public.tax_settings where id;
  if v_settings.seller_name = '' or v_settings.seller_tax_id = '' or v_settings.seller_address = '' then
    return 'tax/not-ready';
  end if;
  if exists (select 1 from public.tax_documents d
              where d.booking_id = p_booking_id and d.kind = 'invoice' and public.tax_invoice_remaining(d.id) > 0) then
    return 'tax/already-issued';
  end if;
  return null;
end;
$$;
revoke all on function public.tax_invoice_blocker(bigint) from public, anon, authenticated;
grant execute on function public.tax_invoice_blocker(bigint) to service_role;

-- Next number of a kind for the year of the given date. Gapless: the counter
-- row is locked until the issuing transaction ends.
create function public.tax_next_seq(p_kind text, p_date date)
returns integer
language sql
security definer
set search_path = ''
as $$
  insert into public.tax_counters (kind, year, last_seq)
  values (p_kind, extract(year from p_date)::integer, 1)
  on conflict (kind, year) do update set last_seq = public.tax_counters.last_seq + 1
  returning last_seq;
$$;
revoke all on function public.tax_next_seq(text, date) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Issuing
-- ---------------------------------------------------------------------------

-- Issue the tax invoice of a paid public booking. Internal: callers check who may do it.
create function public.issue_tax_invoice(p_booking_id bigint, p_issued_by text)
returns public.tax_documents
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row      public.public_bookings;
  v_booking  public.bookings;
  v_settings public.tax_settings;
  v_blocker  text;
  v_date     date := public.bkk_today();
  v_seq      integer;
  v_vat      numeric(12,2);
  v_text     text;
  v_doc      public.tax_documents;
begin
  -- One booking at a time, so two clicks cannot issue two invoices.
  select * into v_row from public.public_bookings where booking_id = p_booking_id for update;
  v_blocker := public.tax_invoice_blocker(p_booking_id);
  if v_blocker is not null then
    raise exception '%', v_blocker;
  end if;
  select * into v_booking from public.bookings where id = p_booking_id;
  if v_booking.price_total < 1 then
    raise exception 'tax/invalid-amount';
  end if;
  select * into v_settings from public.tax_settings where id;
  select 'ค่าห้องพัก ' || h.name || ' ห้อง ' || r.name
         || ' เข้าพัก ' || to_char(v_booking.check_in, 'DD/MM/YYYY') || ' ถึง ' || to_char(v_booking.check_out, 'DD/MM/YYYY')
         || ' จำนวน ' || (v_booking.check_out - v_booking.check_in) || ' คืน ' || v_booking.units || ' ห้อง'
         || ' (เลขที่จอง ' || v_booking.code || ')'
    into v_text
    from public.hotels h join public.rooms r on r.id = v_booking.room_id
   where h.id = v_booking.hotel_id;
  v_vat := round(v_booking.price_total * v_settings.vat_rate / (100 + v_settings.vat_rate), 2);
  v_seq := public.tax_next_seq('invoice', v_date);
  insert into public.tax_documents (
    kind, number, year, seq, booking_id, issue_date, issued_by,
    seller_name, seller_tax_id, seller_branch, seller_address, seller_phone,
    buyer_name, buyer_tax_id, buyer_branch, buyer_address,
    description, vat_rate, total, vat, net)
  values (
    'invoice', v_settings.invoice_prefix || extract(year from v_date)::integer || '-' || lpad(v_seq::text, 6, '0'),
    extract(year from v_date)::integer, v_seq, p_booking_id, v_date, left(coalesce(p_issued_by, ''), 100),
    v_settings.seller_name, v_settings.seller_tax_id, v_settings.seller_branch, v_settings.seller_address, v_settings.seller_phone,
    btrim(v_row.tax_name), v_row.tax_id, nullif(btrim(coalesce(v_row.tax_branch, '')), ''), btrim(v_row.tax_address),
    coalesce(v_text, 'ค่าห้องพัก (เลขที่จอง ' || v_booking.code || ')'), v_settings.vat_rate,
    v_booking.price_total, v_vat, v_booking.price_total - v_vat)
  returning * into v_doc;
  return v_doc;
end;
$$;
revoke all on function public.issue_tax_invoice(bigint, text) from public, anon, authenticated;

-- Issue a credit note against an invoice. Internal.
create function public.issue_credit_note(p_invoice_id bigint, p_amount integer, p_reason text, p_issued_by text)
returns public.tax_documents
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invoice  public.tax_documents;
  v_settings public.tax_settings;
  v_reason   text := nullif(btrim(left(coalesce(p_reason, ''), 300)), '');
  v_date     date := public.bkk_today();
  v_seq      integer;
  v_vat      numeric(12,2);
  v_doc      public.tax_documents;
begin
  -- Lock the invoice so two credit notes cannot take back more than its total.
  select * into v_invoice from public.tax_documents where id = p_invoice_id and kind = 'invoice' for update;
  if not found then
    raise exception 'tax/not-found';
  end if;
  if v_reason is null then
    raise exception 'tax/invalid-input';
  end if;
  if p_amount is null or p_amount < 1 or p_amount > public.tax_invoice_remaining(p_invoice_id) then
    raise exception 'tax/invalid-amount';
  end if;
  select * into v_settings from public.tax_settings where id;
  v_vat := round(p_amount * v_invoice.vat_rate / (100 + v_invoice.vat_rate), 2);
  v_seq := public.tax_next_seq('credit', v_date);
  insert into public.tax_documents (
    kind, number, year, seq, booking_id, ref_id, issue_date, issued_by,
    seller_name, seller_tax_id, seller_branch, seller_address, seller_phone,
    buyer_name, buyer_tax_id, buyer_branch, buyer_address,
    description, vat_rate, total, vat, net, reason)
  values (
    'credit', v_settings.credit_prefix || extract(year from v_date)::integer || '-' || lpad(v_seq::text, 6, '0'),
    extract(year from v_date)::integer, v_seq, v_invoice.booking_id, v_invoice.id, v_date, left(coalesce(p_issued_by, ''), 100),
    v_invoice.seller_name, v_invoice.seller_tax_id, v_invoice.seller_branch, v_invoice.seller_address, v_invoice.seller_phone,
    v_invoice.buyer_name, v_invoice.buyer_tax_id, v_invoice.buyer_branch, v_invoice.buyer_address,
    v_invoice.description, v_invoice.vat_rate, p_amount, v_vat, p_amount - v_vat, v_reason)
  returning * into v_doc;
  return v_doc;
end;
$$;
revoke all on function public.issue_credit_note(bigint, integer, text, text) from public, anon, authenticated;

-- Staff: issue the invoice by hand (the seller details were missing when the
-- payment was accepted, the buyer asked later, or the first one was credited in full).
create function public.staff_issue_tax_invoice(p_booking_id bigint)
returns public.tax_documents
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff_id bigint := public.current_staff_id();
begin
  if v_staff_id is null then
    raise exception 'staff/not-staff' using errcode = '42501';
  end if;
  return public.issue_tax_invoice(p_booking_id, (select name from public.staff where id = v_staff_id));
end;
$$;
revoke all on function public.staff_issue_tax_invoice(bigint) from public, anon;
grant execute on function public.staff_issue_tax_invoice(bigint) to authenticated;

-- Staff: issue a credit note for part or all of an invoice.
create function public.staff_issue_credit_note(p_invoice_id bigint, p_amount integer, p_reason text)
returns public.tax_documents
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff_id bigint := public.current_staff_id();
begin
  if v_staff_id is null then
    raise exception 'staff/not-staff' using errcode = '42501';
  end if;
  return public.issue_credit_note(p_invoice_id, p_amount, p_reason, (select name from public.staff where id = v_staff_id));
end;
$$;
revoke all on function public.staff_issue_credit_note(bigint, integer, text) from public, anon;
grant execute on function public.staff_issue_credit_note(bigint, integer, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Automatic documents when the payment status changes
-- ---------------------------------------------------------------------------
create function public.public_bookings_tax_documents()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name    text := coalesce((select name from public.staff where id = public.current_staff_id()), '');
  v_invoice record;
begin
  if new.payment_status = 'paid' and old.payment_status <> 'paid' then
    -- Missing seller or buyer details must not stop the payment: staff issue the invoice later.
    if new.want_tax_invoice and public.tax_invoice_blocker(new.booking_id) is null then
      perform public.issue_tax_invoice(new.booking_id, v_name);
    end if;
  elsif new.payment_status in ('refund_due', 'refunded') and old.payment_status not in ('refund_due', 'refunded') then
    -- The stay is cancelled after payment: take back what the invoices still hold.
    for v_invoice in
      select d.id, public.tax_invoice_remaining(d.id) as remaining
        from public.tax_documents d
       where d.booking_id = new.booking_id and d.kind = 'invoice'
       order by d.id
    loop
      if v_invoice.remaining > 0 then
        perform public.issue_credit_note(v_invoice.id, v_invoice.remaining, 'ยกเลิกการจองและคืนเงิน', v_name);
      end if;
    end loop;
  end if;
  return null;
end;
$$;
revoke all on function public.public_bookings_tax_documents() from public, anon, authenticated;
create trigger public_bookings_tax_documents after update of payment_status on public.public_bookings
  for each row execute function public.public_bookings_tax_documents();
