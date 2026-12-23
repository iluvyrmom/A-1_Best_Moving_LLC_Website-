# A-1 deposits: how they went live (Dec 22, 2026)

- The site publishes from GitHub `main` (Netlify a-1bestmoving). Each publish uses 15 Netlify credits.
- Date holds and paid bookings: Supabase function `a1-bookings` (Hurkl-production), source in `supabase/functions/`.
- Stripe key: Netlify setting STRIPE_SECRET_KEY. Webhook signing secret: Supabase Vault, `a1_stripe_webhook_secret`
  (migration `supabase/migrations/20261222141500_a1_webhook_secret.sql`).
- One-time setup: record a one-hour token hash (purpose `a1-webhook-setup`) in `a1_integration_keys`, then
  POST /api/stripe/webhook-setup with header `x-setup-token`. It answers 404 when no token is waiting.
- If the payment page can't open, the move still goes in as a request marked "DEPOSIT NOT PAID" (Dec 23, 2026). The backup
  copy in Netlify Forms leaves first. To undo only this: put commit 3826bfa back on `main` (Netlify deploy 6b2a86f6339f3710c27822dc).
- Test: `node --test tests/*.test.*`. Then hold a far-off date, stop on Stripe's page, and cancel the hold.
- Undo: put `hurkl-backup/2026-12-22-before-deposits` back on `main` (Netlify deploy 6b2a7f3c3d5d9739248705c3).
