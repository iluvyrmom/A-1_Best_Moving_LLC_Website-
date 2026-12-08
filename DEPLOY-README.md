# A-1 deposit checkout fix: what to deploy (Dec 6, 2026)

This folder is the fixed A-1 Best Moving website. It is GitHub branch
`fix/deposit-checkout-dec6` in iluvyrmom/A-1_Best_Moving_LLC_Website-.
It holds no secrets. The test files use fake placeholder keys only.

## What it fixes
The $100-per-move-day deposit checkout failed with "Secure payment is temporarily unavailable" (503) because:
1. The date-hold service pointed at an old, unconnected endpoint. It now calls the Supabase
   edge function `a1-bookings` on Hurkl-production (already deployed and tested).
2. Stripe's webhook signing secret (STRIPE_WEBHOOK_SECRET) was missing. A one-time,
   token-locked page `/api/stripe/webhook-setup` creates the Stripe webhook from the site's own
   Stripe key and returns the signing secret once.

## Already done (no action needed)
- Supabase: table a1_integration_keys, function a1_booking_status, edge function a1-bookings (v1).
- Netlify env vars on site a-1bestmoving (siteId 3158475e-4671-4b49-841c-1e2c2091b32c):
  HURKL_BOOKING_INTEGRATION_URL, A1_BOOKING_INTEGRATION_SECRET, A1_SETUP_TOKEN, STRIPE_SECRET_KEY.
  They switch on with the next production deploy.

## Deploy steps (from a machine that can reach Netlify)
1. From this folder: `npx netlify-cli deploy --prod --site 3158475e-4671-4b49-841c-1e2c2091b32c`
   (functions live in netlify/functions; netlify.toml is included).
2. Open `https://a-1bestmoving.netlify.app/api/stripe/webhook-setup?token=<A1_SETUP_TOKEN>` once.
   It returns the new webhook's signingSecret and whether the key is live or test mode.
   Save the signingSecret as Netlify env var STRIPE_WEBHOOK_SECRET (secret, production,
   scopes builds/functions/runtime). Never paste it in chat.
3. Delete netlify/functions/stripe-webhook-setup.mjs and tests/webhook-setup.test.mjs,
   delete env var A1_SETUP_TOKEN, and deploy to production again.
4. Test: book a 4+ hour move on a far-off date as a test customer, stop on Stripe's payment
   page without paying, then cancel the test hold (Supabase cancel_a1_booking_hold).

Rollback: Netlify deploy 6b17c6cff2ee20ac778fc751 (the Dec 8 live version).
Tests: `node --test tests/` (23 pass).
