-- A-1 deposits (founder go, 2026-12-22): Stripe's webhook signing secret lives in Supabase Vault.
-- The website's one-time setup stores it here and its server functions read it through a1-bookings, so nobody
-- ever sees or pastes it. Service role only.
create or replace function public.a1_use_setup_token(p_sha256 text)
returns boolean language plpgsql set search_path to '' as $$
begin
  -- One use, one hour: the row is removed the moment it matches.
  delete from public.a1_integration_keys
  where purpose = 'a1-webhook-setup' and key_sha256 = p_sha256 and created_at > now() - interval '1 hour';
  return found;
end $$;

create or replace function public.a1_store_webhook_secret(p_secret text)
returns boolean language plpgsql security definer set search_path to '' as $$
begin
  if p_secret is null or p_secret !~ '^whsec_[A-Za-z0-9+/=_-]{16,200}$' then
    raise exception using errcode = '22023', message = 'invalid signing secret';
  end if;
  -- Never replaces a stored secret: that would stop payments from confirming.
  if exists (select 1 from vault.secrets where name = 'a1_stripe_webhook_secret') then return false; end if;
  perform vault.create_secret(p_secret, 'a1_stripe_webhook_secret', 'Stripe webhook signing secret for the A-1 website deposits');
  return true;
end $$;

create or replace function public.a1_webhook_secret()
returns text language sql stable security definer set search_path to '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'a1_stripe_webhook_secret' limit 1;
$$;

revoke all on function public.a1_use_setup_token(text) from public, anon, authenticated;
revoke all on function public.a1_store_webhook_secret(text) from public, anon, authenticated;
revoke all on function public.a1_webhook_secret() from public, anon, authenticated;
grant execute on function public.a1_use_setup_token(text) to service_role;
grant execute on function public.a1_store_webhook_secret(text) to service_role;
grant execute on function public.a1_webhook_secret() to service_role;
-- Undo: drop the three functions, then delete from vault.secrets where name = 'a1_stripe_webhook_secret'
-- (and delete the matching webhook in Stripe).
