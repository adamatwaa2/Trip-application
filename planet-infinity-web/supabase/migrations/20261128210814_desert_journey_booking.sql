-- Additive, opt-in path. No rates, dates, trips or availability are seeded.
-- Offers live in trips.media.desertOffers and must be approved by an operator.
create unique index bookings_desert_request_key on public.bookings ((selections->>'desertRequestKey'))
  where selections->>'kind' = 'desert-booking-v1';

-- Existing anonymous legacy RPCs must not bypass the new room/offer pricing.
-- Keep deliberate administrator quote conversion available for private trips.
create or replace function private.guard_desert_booking_entry()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists(select 1 from public.trips where id=new.trip_id and slug in ('dune-siwa','white-desert-2-days','white-desert-3-days','siwa-oasis'))
    and current_setting('role',true) is distinct from 'service_role' then
    if current_setting('role',true)='authenticated' and private.is_pi_admin() then return new; end if;
    raise exception 'Use the approved desert journey booking flow';
  end if;
  return new;
end;
$$;
revoke all on function private.guard_desert_booking_entry() from public,anon,authenticated;
create trigger bookings_guard_desert_entry before insert on public.bookings
  for each row execute function private.guard_desert_booking_entry();

create or replace function public.submit_desert_booking(
  p_trip_id uuid, p_request_key uuid, p_offer_version text, p_selection jsonb,
  p_total_piasters bigint, p_due_piasters bigint, p_full_name text, p_email text,
  p_phone text, p_guests jsonb, p_notes text
) returns table(booking_number text, payment_token uuid)
language plpgsql security invoker set search_path = '' as $$
declare
  t public.trips; b public.bookings; o jsonb; room jsonb; rate jsonb; g jsonb; pol public.policies;
  cid uuid; n integer; allocated integer := 0; occupancy integer; rooms integer; quantity integer;
  total bigint := 0; due bigint; per_person bigint; safari integer; vehicles integer; cap integer;
  departure timestamptz; required text[] := array['booking','cancellation','refund','payment','terms','etiquette','privacy'];
  request_hash text := md5(jsonb_build_array(p_trip_id,p_offer_version,p_selection,p_total_piasters,p_due_piasters,p_full_name,p_email,p_phone,p_guests,p_notes)::text);
begin
  if jsonb_typeof(p_selection) is distinct from 'object' or pg_column_size(p_selection)>18000 then raise exception 'Invalid selection'; end if;
  if p_request_key is null or p_full_name is null or char_length(trim(p_full_name)) not between 2 and 120
    or p_email is null or char_length(p_email)>254 or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
    or p_phone is null or p_phone !~ '^[+0-9 ()-]{6,40}$' or char_length(coalesce(p_notes,''))>2000 then raise exception 'Invalid guest details'; end if;
  select * into t from public.trips where id=p_trip_id for update;
  if t.id is null then raise exception 'Trip unavailable'; end if;
  select * into b from public.bookings where selections->>'kind'='desert-booking-v1' and selections->>'desertRequestKey'=p_request_key::text;
  if b.id is not null then
    if b.selections->>'desertRequestHash' is distinct from request_hash then raise exception 'Request key reused with changed details'; end if;
    return query select b.booking_number,b.payment_token; return;
  end if;
  if not t.is_published or t.booking_mode<>'booking' or t.application_required
    or t.slug not in ('dune-siwa','white-desert-2-days','white-desert-3-days','siwa-oasis')
    or p_selection->>'slug' is distinct from t.slug or p_selection->>'mode' is distinct from 'group'
    or p_selection->>'payment' not in ('deposit','full') then raise exception 'Trip unavailable'; end if;
  select value into o from jsonb_array_elements(coalesce(t.media->'desertOffers','[]'))
    where value->>'departureId'=p_selection->>'departureId' and value->>'version'=p_offer_version;
  if o is null or o->>'confirmed' is distinct from 'true' or coalesce(o->>'policy','')='' or (o->>'validUntil')::timestamptz<=now()
    or (o->>'departureAt')::timestamptz<=now() then raise exception 'Offer expired or unconfirmed'; end if;
  departure:=(o->>'departureAt')::timestamptz; n:=(p_selection->>'travelers')::integer;
  if n is null or n not between 1 and 40 or jsonb_typeof(p_selection->'rooms') is distinct from 'array'
    or jsonb_array_length(p_selection->'rooms') not between 1 and 4 then raise exception 'Invalid room allocation'; end if;
  if jsonb_typeof(p_guests) is distinct from 'array' or jsonb_array_length(p_guests)<>n or pg_column_size(p_guests)>18000 then raise exception 'Invalid guest roster'; end if;
  for g in select value from jsonb_array_elements(p_guests) loop
    if char_length(trim(coalesce(g->>'name',''))) not between 2 and 120 or coalesce(g->>'phone','') !~ '^[+0-9 ()-]{6,40}$' then raise exception 'Invalid guest roster'; end if;
  end loop;
  for room in select value from jsonb_array_elements(p_selection->'rooms') loop
    if (room->>'occupancy') !~ '^[1-4]$' or (room->>'count') !~ '^[0-9]+$' then raise exception 'Invalid room allocation'; end if;
    occupancy:=(room->>'occupancy')::integer; rooms:=(room->>'count')::integer;
    if rooms is null or rooms not between 1 and 40 then raise exception 'Invalid room count'; end if;
    select value into strict rate from jsonb_array_elements(o->'rates')
      where value->>'tier'=p_selection->>'tier' and (value->>'occupancy')::integer=occupancy;
    per_person:=(rate->>'perPerson')::bigint;
    if per_person is null or per_person<=0 then raise exception 'Rate needs confirmation'; end if;
    quantity:=occupancy*rooms; allocated:=allocated+quantity; total:=total+per_person*quantity;
  end loop;
  if allocated<>n then raise exception 'Room allocation mismatch'; end if;
  if p_selection->>'cairoTransfer'='true' then
    if t.slug not in ('white-desert-2-days','white-desert-3-days') or o->>'transportIncluded' is distinct from 'false'
      or o->>'cairoTransfer' is null or (o->>'cairoTransfer')::bigint<0 then raise exception 'Transport unavailable or already included'; end if;
    total:=total+(o->>'cairoTransfer')::bigint*n;
  end if;
  safari:=(p_selection->>'safariTravelers')::integer; vehicles:=(p_selection->>'djaraVehicles')::integer;
  if safari is null or safari not between 0 and n or vehicles is null or vehicles not between 0 and 10 then raise exception 'Invalid add-on quantity'; end if;
  if safari>0 then
    if t.slug not in ('siwa-oasis','dune-siwa') or o->>'safari' is null or (o->>'safari')::bigint<0 then raise exception 'Safari needs confirmation'; end if;
    total:=total+(o->>'safari')::bigint*safari;
  end if;
  if vehicles>0 then
    cap:=(o#>>'{djara,capacity}')::integer;
    if t.slug<>'white-desert-3-days' or n<4 or o#>>'{djara,confirmed}' is distinct from 'true' or cap is null or cap<1 or cap*vehicles<n
      or o#>>'{djara,perVehicle}' is null or (o#>>'{djara,perVehicle}')::bigint<0 then raise exception 'Djara capacity needs confirmation'; end if;
    total:=total+(o#>>'{djara,perVehicle}')::bigint*vehicles;
  end if;
  due:=total;
  if p_selection->>'payment'='deposit' then
    if o->>'depositPercent' is null or (o->>'depositPercent')::integer not between 1 and 99 then raise exception 'Deposit not configured'; end if;
    due:=ceil(total::numeric*(o->>'depositPercent')::integer/100);
  end if;
  if total<=0 or total>999999999999 or total is distinct from p_total_piasters or due is distinct from p_due_piasters then raise exception 'Price changed'; end if;
  if o->>'capacity' is null or (select coalesce(sum(guest_count),0) from public.bookings where trip_id=t.id and scheduled_at=departure and status in ('pending','confirmed'))+n>(o->>'capacity')::integer then raise exception 'Insufficient availability'; end if;
  if exists(select 1 from unnest(required) rp left join public.policies p on p.slug=rp where p.id is null or not p.is_active or btrim(p.body)='') then raise exception 'Policies unavailable'; end if;
  if exists(select 1 from public.bookings existing join public.customers c on c.id=existing.customer_id where c.email=lower(trim(p_email)) and existing.trip_id=t.id and existing.created_at>now()-interval '2 minutes') then raise exception 'Please wait before booking again'; end if;
  insert into public.customers as c(full_name,email,phone,auth_user_id) values(trim(p_full_name),lower(trim(p_email)),trim(p_phone),null)
    on conflict(lower(email)) do update set full_name=excluded.full_name,phone=excluded.phone,updated_at=now() returning c.id into cid;
  insert into public.bookings(customer_id,booking_type,status,trip_id,scheduled_at,guest_count,selections,total_amount,currency,notes)
    values(cid,'trip','pending',t.id,departure,n,jsonb_build_object('kind','desert-booking-v1','desertRequestKey',p_request_key,'desertRequestHash',request_hash,'desertSelection',p_selection,'desertOffer',o,'desertDuePiasters',due),total::numeric/100,'EGP',nullif(trim(p_notes),'')) returning * into b;
  quantity:=0;
  for g in select value from jsonb_array_elements(p_guests) loop
    insert into public.booking_guests(booking_id,full_name,phone,is_primary) values(b.id,trim(g->>'name'),trim(g->>'phone'),quantity=0); quantity:=quantity+1;
  end loop;
  for pol in select * from public.policies where slug=any(required) and is_active loop
    insert into public.policy_acceptances(policy_id,policy_version,customer_id,booking_id) values(pol.id,pol.version,cid,b.id);
  end loop;
  return query select b.booking_number,b.payment_token;
end;
$$;
revoke all on function public.submit_desert_booking(uuid,uuid,text,jsonb,bigint,bigint,text,text,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.submit_desert_booking(uuid,uuid,text,jsonb,bigint,bigint,text,text,text,jsonb,text) to service_role;

-- Persist the attempt BEFORE calling Paymob. Concurrent clicks cannot create two intentions.
create or replace function public.claim_desert_paymob_checkout(p_token uuid)
returns table(payment_id uuid,provider_reference text,amount numeric,checkout_url text,claimed boolean)
language plpgsql security invoker set search_path = '' as $$
declare b public.bookings; p public.payments; due numeric; attempt_key text;
begin
  select * into b from public.bookings where payment_token=p_token for update;
  if b.id is null or b.status not in ('pending','confirmed') or b.currency<>'EGP' or b.selections->>'kind' is distinct from 'desert-booking-v1' then raise exception 'Booking unavailable'; end if;
  if b.scheduled_at<=now() then raise exception 'Departure has passed'; end if;
  due:=least(b.total_amount-b.amount_paid, greatest(0,(b.selections->>'desertDuePiasters')::numeric/100-b.amount_paid));
  -- After the selected deposit is verified, the next explicit checkout settles the balance.
  if due=0 then due:=b.total_amount-b.amount_paid; end if;
  if due<=0 then raise exception 'Already paid'; end if;
  select * into p from public.payments where booking_id=b.id and provider='paymob'
    and provider_data->>'kind'='desert-checkout-v1' and gateway_status in ('created','pending')
    order by created_at desc limit 1;
  if p.id is not null then
    if p.amount<>due or p.status='void' then raise exception 'Payment attempt needs reconciliation'; end if;
    return query select p.id,p.provider_reference,p.amount,p.checkout_url,false; return;
  end if;
  -- A verified terminal decline can be retried. Ambiguous / manually voided
  -- attempts need reconciliation and never silently become a second intention.
  if exists(select 1 from public.payments prior where prior.booking_id=b.id and prior.provider='paymob'
    and prior.provider_data->>'kind'='desert-checkout-v1' and prior.status='void'
    and not exists(select 1 from public.payment_webhook_events event where event.provider='paymob'
      and event.provider_transaction_id=prior.provider_transaction_id and event.hmac_verified and event.processing_status='processed'))
  then raise exception 'Payment attempt needs reconciliation'; end if;
  attempt_key:='desert:'||b.id::text||':'||b.amount_paid::text||':'||
    (select count(*)::text from public.payments where booking_id=b.id and provider='paymob');
  insert into public.payments(booking_id,amount,currency,payment_method,status,provider,gateway_status,provider_reference,idempotency_key,provider_data)
    values(b.id,due,'EGP','paymob_card','pending','paymob','created',b.booking_number||'-'||gen_random_uuid()::text,attempt_key,jsonb_build_object('kind','desert-checkout-v1')) returning * into p;
  return query select p.id,p.provider_reference,p.amount,p.checkout_url,true;
end;
$$;
revoke all on function public.claim_desert_paymob_checkout(uuid) from public,anon,authenticated;
grant execute on function public.claim_desert_paymob_checkout(uuid) to service_role;

-- Preserve the existing processor, allowing pending -> terminal transitions
-- while preventing a verified success being downgraded by delayed callbacks.
create or replace function private.process_paymob_transaction(
  p_transaction_id text,
  p_order_id text,
  p_merchant_reference text,
  p_amount numeric,
  p_currency text,
  p_success boolean,
  p_pending boolean,
  p_payload jsonb
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.payment_webhook_events;
  v_payment public.payments;
  v_currency text := upper(trim(coalesce(p_currency, '')));
  v_source_type text := lower(coalesce(p_payload #>> '{obj,source_data,type}', 'card'));
  v_payment_method text;
begin
  if char_length(trim(coalesce(p_transaction_id, ''))) not between 1 and 160
     or char_length(trim(coalesce(p_order_id, ''))) not between 1 and 160
  then raise exception 'Invalid Paymob transaction reference'; end if;
  if p_amount is null or p_amount <= 0 or v_currency = ''
  then raise exception 'Invalid Paymob transaction amount'; end if;
  if jsonb_typeof(coalesce(p_payload, '{}'::jsonb)) <> 'object'
     or pg_column_size(coalesce(p_payload, '{}'::jsonb)) > 1000000
  then raise exception 'Invalid Paymob webhook payload'; end if;

  v_payment_method := case
    when v_source_type in ('wallet', 'mobile_wallet') then 'paymob_wallet'
    else 'paymob_card'
  end;

  insert into public.payment_webhook_events(
    provider, provider_event_id, provider_transaction_id,
    hmac_verified, payload, processing_status
  ) values (
    'paymob', trim(p_transaction_id), trim(p_transaction_id),
    true, p_payload, 'received'
  ) on conflict (provider, provider_event_id) do nothing;

  select * into v_event
  from public.payment_webhook_events event
  where event.provider = 'paymob'
    and event.provider_event_id = trim(p_transaction_id)
  for update;

  if v_event.processing_status in ('processed', 'ignored') then
    return 'duplicate';
  end if;

  update public.payment_webhook_events
  set provider_transaction_id = trim(p_transaction_id), hmac_verified = true,
      payload = p_payload, processing_status = 'received',
      error_message = null, processed_at = null
  where id = v_event.id;

  if nullif(trim(coalesce(p_merchant_reference, '')), '') is not null then
    select payment.* into v_payment
    from public.payments payment
    where payment.provider = 'paymob'
      and payment.provider_reference = trim(p_merchant_reference)
    order by payment.created_at desc
    limit 1
    for update;
  end if;

  if v_payment.id is null then
    select payment.* into v_payment
    from public.payments payment
    where payment.provider = 'paymob'
      and payment.provider_order_id = trim(p_order_id)
    order by payment.created_at desc
    limit 1
    for update;
  end if;

  -- Compatibility for attempts created before provider_reference existed.
  if v_payment.id is null and nullif(trim(coalesce(p_merchant_reference, '')), '') is not null then
    select payment.* into v_payment
    from public.payments payment
    join public.bookings booking on booking.id = payment.booking_id
    where payment.provider = 'paymob'
      and booking.booking_number = trim(p_merchant_reference)
      and payment.gateway_status in ('created', 'pending')
    order by payment.created_at desc
    limit 1
    for update of payment;
  end if;

  if v_payment.id is null then
    update public.payment_webhook_events
    set processing_status = 'ignored',
        error_message = 'No matching Paymob payment attempt', processed_at = now()
    where id = v_event.id;
    return 'retry';
  end if;

  -- merchant_order_id is not one of Paymob's signed fields. Require the
  -- signed order.id to match the order bound by the Intention API response.
  -- An early callback must retry after that binding has been saved.
  if v_payment.provider_order_id is null then
    update public.payment_webhook_events set processing_status='failed',error_message='Awaiting order binding',processed_at=now() where id=v_event.id;
    return 'retry';
  end if;
  if v_payment.gateway_status = 'succeeded' or v_payment.status = 'recorded' then
    update public.payment_webhook_events set processing_status='processed',processed_at=now() where id=v_event.id;
    return 'duplicate';
  end if;
  if v_payment.provider_order_id is not null and v_payment.provider_order_id <> trim(p_order_id) then
    raise exception 'Paymob order mismatch';
  end if;

  if v_payment.amount <> round(p_amount, 2) or upper(v_payment.currency) <> v_currency then
    update public.payment_webhook_events
    set processing_status = 'failed',
        error_message = 'Paymob amount or currency mismatch', processed_at = now()
    where id = v_event.id;
    return 'rejected';
  end if;

  if coalesce(p_pending, false) then
    update public.payments
    set gateway_status = 'pending', payment_method = v_payment_method,
        provider_order_id = coalesce(provider_order_id, trim(p_order_id)),
        provider_transaction_id = trim(p_transaction_id),
        provider_data = provider_data || jsonb_build_object('last_webhook', p_payload, 'last_webhook_at', now())
    where id = v_payment.id;
  elsif coalesce(p_success, false) then
    update public.payments
    set status = 'recorded', gateway_status = 'succeeded', payment_method = v_payment_method,
        received_at = coalesce(received_at, now()),
        reference = coalesce(reference, trim(p_transaction_id)),
        provider_order_id = coalesce(provider_order_id, trim(p_order_id)),
        provider_transaction_id = trim(p_transaction_id),
        provider_data = provider_data || jsonb_build_object('last_webhook', p_payload, 'last_webhook_at', now())
    where id = v_payment.id;
  else
    update public.payments
    set status = 'void', gateway_status = 'failed', payment_method = v_payment_method,
        provider_order_id = coalesce(provider_order_id, trim(p_order_id)),
        provider_transaction_id = trim(p_transaction_id),
        provider_data = provider_data || jsonb_build_object('last_webhook', p_payload, 'last_webhook_at', now())
    where id = v_payment.id;
  end if;

  update public.payment_webhook_events
  set processing_status = case when coalesce(p_pending,false) then 'received' else 'processed' end, processed_at = now()
  where id = v_event.id;

  return case when coalesce(p_pending, false) then 'pending'
              when coalesce(p_success, false) then 'succeeded'
              else 'failed' end;
end;
$$;

revoke all on function private.process_paymob_transaction(
  text, text, text, numeric, text, boolean, boolean, jsonb
) from public, anon, authenticated;
grant execute on function private.process_paymob_transaction(
  text, text, text, numeric, text, boolean, boolean, jsonb
) to service_role;
