-- Paymob fees are charged to the customer and excluded from the trip balance.
alter table public.payments
  add column if not exists gateway_fee_amount numeric(12,2) not null default 0;

do $$ begin
  alter table public.payments
    add constraint payments_gateway_fee_amount_check
    check (gateway_fee_amount >= 0 and gateway_fee_amount <= amount);
exception when duplicate_object then null;
end $$;

create or replace function private.recalculate_booking_paid_amount()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare target_booking_id uuid;
begin
  if tg_op = 'DELETE' then
    target_booking_id := old.booking_id;
  else
    target_booking_id := new.booking_id;
  end if;

  update public.bookings
  set amount_paid = coalesce((
        select sum(greatest(0, payment.amount - payment.gateway_fee_amount))
        from public.payments payment
        where payment.booking_id = target_booking_id
          and payment.status = 'recorded'
      ), 0),
      updated_at = now()
  where id = target_booking_id;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function private.recalculate_booking_paid_amount() from public, anon, authenticated;

create or replace function public.claim_desert_paymob_checkout(p_token uuid)
returns table(payment_id uuid, provider_reference text, amount numeric, checkout_url text, claimed boolean)
language plpgsql
set search_path = ''
as $$
declare
  b public.bookings;
  p public.payments;
  due numeric;
  fee numeric;
  gross numeric;
  attempt_key text;
begin
  select * into b from public.bookings where payment_token = p_token for update;
  if b.id is null or b.status not in ('pending','confirmed') or b.currency <> 'EGP'
     or b.selections->>'kind' is distinct from 'desert-booking-v1' then
    raise exception 'Booking unavailable';
  end if;
  if b.scheduled_at <= now() then raise exception 'Departure has passed'; end if;

  due := least(
    b.total_amount - b.amount_paid,
    greatest(0, (b.selections->>'desertDuePiasters')::numeric / 100 - b.amount_paid)
  );
  if due = 0 then due := b.total_amount - b.amount_paid; end if;
  if due <= 0 then raise exception 'Already paid'; end if;

  fee := round(due * 0.025, 2);
  gross := due + fee;

  select * into p from public.payments
  where booking_id = b.id and provider = 'paymob'
    and provider_data->>'kind' = 'desert-checkout-v1'
    and gateway_status in ('created','pending')
  order by created_at desc limit 1;

  if p.id is not null then
    if p.amount <> gross or p.gateway_fee_amount <> fee or p.status = 'void' then
      raise exception 'Payment attempt needs reconciliation';
    end if;
    return query select p.id, p.provider_reference, p.amount, p.checkout_url, false;
    return;
  end if;

  if exists(
    select 1 from public.payments prior
    where prior.booking_id = b.id and prior.provider = 'paymob'
      and prior.provider_data->>'kind' = 'desert-checkout-v1'
      and prior.status = 'void'
      and not exists(
        select 1 from public.payment_webhook_events event
        where event.provider = 'paymob'
          and event.provider_transaction_id = prior.provider_transaction_id
          and event.hmac_verified
          and event.processing_status = 'processed'
      )
  ) then
    raise exception 'Payment attempt needs reconciliation';
  end if;

  attempt_key := 'desert:' || b.id::text || ':' || b.amount_paid::text || ':' ||
    (select count(*)::text from public.payments where booking_id = b.id and provider = 'paymob');

  insert into public.payments(
    booking_id, amount, gateway_fee_amount, currency, payment_method, status, provider,
    gateway_status, provider_reference, idempotency_key, provider_data
  ) values (
    b.id, gross, fee, 'EGP', 'paymob_card', 'pending', 'paymob',
    'created', b.booking_number || '-' || gen_random_uuid()::text, attempt_key,
    jsonb_build_object(
      'kind', 'desert-checkout-v1',
      'customer_payment_base_egp', due,
      'customer_payment_fee_egp', fee
    )
  ) returning * into p;

  return query select p.id, p.provider_reference, p.amount, p.checkout_url, true;
end;
$$;
revoke all on function public.claim_desert_paymob_checkout(uuid) from public, anon, authenticated;
grant execute on function public.claim_desert_paymob_checkout(uuid) to service_role;

-- Keep the trip cards connected to editable Admin records, with no invented
-- final price or supplier availability. Merge media so approved offers survive.
insert into public.trips (slug, title, short_description, description, destination, duration_label, booking_mode, is_published, price_egp, media)
values
  ('dune-siwa', 'DUNE — White Desert × Siwa', 'White Desert and Siwa in one six-day journey.', 'A proposed 6-day / 5-night program with White Desert camping, a transit night, three Siwa nights and two themed DUNE evenings.', 'Western Desert, Egypt', '6 days / 5 nights', 'request', true, null,
   '{"hero":"/media/dune/destinations/white-desert-night.webp","heroAlt":"White Desert at night","gallery":[{"src":"/media/dune/destinations/white-desert.webp","alt":"White Desert, Egypt"},{"src":"/media/dune/destinations/black-desert.webp","alt":"Black Desert, Egypt"},{"src":"/media/dune/destinations/siwa-oasis.webp","alt":"Siwa Oasis, Egypt"},{"src":"/media/dune/destinations/siwa-shali.webp","alt":"Shali, Siwa"}]}'::jsonb),
  ('white-desert', 'WHITE — The White Desert', 'Choose one of two White Desert programs.', 'One public card links to the 2-day / 1-night and 3-day / 2-night choices.', 'Bahariya & White Desert, Egypt', '2 or 3 days', 'request', false, null,
   '{"hero":"/media/dune/destinations/white-desert.webp","heroAlt":"White Desert, Egypt"}'::jsonb),
  ('white-desert-2-days', 'White Desert — 2 days / 1 night', 'One camping night in the White Desert.', 'A two-day White Desert program. Dates, inclusions and supplier rates require confirmation.', 'Bahariya & White Desert, Egypt', '2 days / 1 night', 'request', true, null,
   '{"hero":"/media/dune/destinations/white-desert.webp","heroAlt":"White Desert, Egypt","gallery":[{"src":"/media/dune/destinations/white-desert.webp","alt":"White Desert, Egypt"},{"src":"/media/dune/destinations/black-desert.webp","alt":"Black Desert, Egypt"},{"src":"/media/dune/destinations/white-desert-night.webp","alt":"White Desert at night"}]}'::jsonb),
  ('white-desert-3-days', 'White Desert — 3 days / 2 nights', 'Two camping nights with an optional Djara request.', 'A three-day White Desert program. Dates, inclusions and supplier rates require confirmation.', 'Bahariya & White Desert, Egypt', '3 days / 2 nights', 'request', true, null,
   '{"hero":"/media/dune/destinations/white-desert.webp","heroAlt":"White Desert, Egypt","gallery":[{"src":"/media/dune/destinations/white-desert.webp","alt":"White Desert, Egypt"},{"src":"/media/dune/destinations/black-desert.webp","alt":"Black Desert, Egypt"},{"src":"/media/dune/destinations/white-desert-night.webp","alt":"White Desert at night"}]}'::jsonb),
  ('siwa-oasis', 'Siwa Oasis', 'A four-day / three-night oasis trip with room choices.', 'Weekly Thursday date requests; rate and room availability need confirmation.', 'Siwa, Egypt', '4 days / 3 nights', 'request', true, null,
   '{"hero":"/media/dune/destinations/siwa-oasis.webp","heroAlt":"Siwa Oasis, Egypt","weeklyDepartureDay":"thursday"}'::jsonb)
on conflict (slug) do update set
  title = excluded.title,
  short_description = excluded.short_description,
  description = excluded.description,
  destination = excluded.destination,
  duration_label = excluded.duration_label,
  booking_mode = 'request',
  is_published = excluded.is_published,
  price_egp = null,
  media = public.trips.media || excluded.media
where not public.trips.is_published or public.trips.price_egp is null;
