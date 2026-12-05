-- Allow an approved desert departure to accept a private transfer receipt.
-- The booking and quote are still validated by submit_desert_booking; this
-- function only attaches the uploaded receipt to that locked booking.
create or replace function public.submit_desert_manual_payment(
  p_payment_token uuid,
  p_payment_method text,
  p_payment_proof text
) returns table(payment_id uuid)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  b public.bookings;
  prior public.payments;
  trip_slug text;
  due numeric;
  inserted_id uuid;
begin
  if p_payment_token is null
    or p_payment_method is null
    or p_payment_method not in ('instapay', 'vodafone_cash')
    or p_payment_proof is null
    or p_payment_proof !~ '^pending/[0-9]{4}-[0-9]{2}/[0-9a-f-]{36}\.(jpg|png|webp)$' then
    raise exception 'Invalid manual payment details';
  end if;

  select * into b
  from public.bookings
  where payment_token = p_payment_token
  for update;

  if b.id is null or b.status not in ('pending', 'confirmed')
    or b.currency <> 'EGP'
    or b.selections->>'kind' is distinct from 'desert-booking-v1'
    or b.scheduled_at <= now() then
    raise exception 'Booking unavailable';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_payment_proof, 0));

  select slug into trip_slug from public.trips where id = b.trip_id;
  if trip_slug is null or trip_slug not in ('dune-siwa', 'white-desert-2-days', 'white-desert-3-days', 'siwa-oasis') then
    raise exception 'Not a desert booking';
  end if;

  if not exists (
    select 1 from storage.objects
    where bucket_id = 'payment-proofs' and name = p_payment_proof
  ) then
    raise exception 'Payment receipt upload is missing';
  end if;

  select * into prior from public.payments
  where payment_proof_path = p_payment_proof
  limit 1;
  if prior.id is not null then
    if prior.booking_id = b.id and prior.payment_method = p_payment_method then
      return query select prior.id;
      return;
    end if;
    raise exception 'This receipt is already linked to a booking';
  end if;

  select * into prior from public.payments
  where booking_id = b.id and provider = 'manual'
    and status = 'pending' and payment_proof_path is not null
  order by created_at desc limit 1;
  if prior.id is not null then
    raise exception 'A receipt is already awaiting verification for this booking';
  end if;

  if exists (
    select 1 from public.payments
    where booking_id = b.id and provider = 'paymob'
      and gateway_status in ('created', 'pending') and status = 'pending'
  ) then
    raise exception 'A Paymob payment is already in progress';
  end if;

  due := least(
    b.total_amount - b.amount_paid,
    greatest(0, (b.selections->>'desertDuePiasters')::numeric / 100 - b.amount_paid)
  );
  if due = 0 then due := b.total_amount - b.amount_paid; end if;
  if due <= 0 then raise exception 'Booking is already paid'; end if;

  insert into public.payments(
    booking_id, amount, currency, payment_method, status, provider,
    gateway_status, payment_proof_path, notes
  ) values (
    b.id, due, 'EGP', p_payment_method, 'pending', 'manual',
    'pending', p_payment_proof, 'Desert trip transfer receipt awaiting admin verification.'
  ) returning id into inserted_id;

  return query select inserted_id;
end;
$$;

revoke all on function public.submit_desert_manual_payment(uuid, text, text) from public, anon, authenticated;
grant execute on function public.submit_desert_manual_payment(uuid, text, text) to service_role;
