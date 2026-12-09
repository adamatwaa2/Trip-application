-- Direct bookings may use Paymob without a manual transfer receipt.
-- Manual transfers still require a private receipt when the trip requires it.
do $migration$
declare
  target regprocedure;
  function_definition text;
  updated_definition text;
  old_guard constant text := $old$
  if trip.payment_proof_required and (payment is null or jsonb_typeof(payment) <> 'object') then raise exception 'Payment proof is required for this trip'; end if;
$old$;
  new_guard constant text := $new$
  payment_method := lower(nullif(trim(selections ->> 'preferredPaymentMethod'), ''));
  if payment_method is null then
    payment_method := 'manual';
  end if;
  if payment_method not in ('manual', 'paymob') then
    raise exception 'Choose a valid payment method';
  end if;
  if payment_method = 'paymob' and payment is not null then
    raise exception 'Use either Paymob or an uploaded transfer receipt, not both';
  end if;
  if trip.payment_proof_required and payment_method = 'manual' and (payment is null or jsonb_typeof(payment) <> 'object') then
    raise exception 'Payment proof is required for this trip';
  end if;
$new$;
begin
  foreach target in array array[
    'private.submit_public_trip_booking(uuid, text, text, text, integer, jsonb, text, text[], boolean)'::regprocedure,
    'private.submit_public_accommodation_trip_booking(uuid, text, text, text, integer, jsonb, text, text[], boolean)'::regprocedure
  ] loop
    function_definition := pg_get_functiondef(target);
    if position(old_guard in function_definition) = 0 then
      raise exception 'Expected payment-proof guard not found in %', target;
    end if;
    updated_definition := replace(function_definition, old_guard, new_guard);
    execute updated_definition;
  end loop;
end;
$migration$;
