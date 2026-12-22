-- A-1 deposits (2026-12-22): a payment confirmed late (HURKL was unreachable, Stripe retried) must never take a day that
-- another customer paid for or is holding in the meantime. It is refused with 22023, and the owner gets an alert to
-- rebook or refund. Adds one check to the live confirm_a1_booking_payment; everything else in it is unchanged.
do $m$
declare
  v_def text := pg_get_functiondef('public.confirm_a1_booking_payment(text,uuid,text,text,integer,text)'::regprocedure);
  v_anchor text := $a$message = 'reservation is not awaiting payment';
  end if;
$a$;
  v_check text := $c$
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_reservation.company_id::text || ':' || d.requested_date::text, 0)
  ) from (select unnest(v_reservation.requested_dates) as requested_date order by 1) d;

  if exists (
    select 1 from public.booking_reservations other
    where other.company_id = v_reservation.company_id
      and other.id <> v_reservation.id
      and other.requested_dates && v_reservation.requested_dates
      and (other.status = 'paid' or (other.status = 'payment_pending' and other.expires_at > now()))
  ) or exists (
    select 1 from public.leads l
    where l.company_id = v_reservation.company_id
      and l.id <> v_reservation.lead_id
      and l.status = 'booked'
      and l.move_date = any(v_reservation.requested_dates)
  ) then
    raise exception using errcode = '22023', message = 'move day was taken before this payment arrived';
  end if;
$c$;
begin
  if position('move day was taken before' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_anchor, ''))) / length(v_anchor) <> 1 then
    raise exception 'confirm_a1_booking_payment has changed; review before adding the check';
  end if;
  execute replace(v_def, v_anchor, v_anchor || v_check);
end $m$;
