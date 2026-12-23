# A-1 deposits: how they went live (Dec 22, 2026)

- The site publishes from GitHub `main` (Netlify a-1bestmoving). Each publish uses 15 Netlify credits.
- Date holds and paid bookings: Supabase function `a1-bookings` (Hurkl-production), source in `supabase/functions/`.
- Stripe key: Netlify setting STRIPE_SECRET_KEY. Webhook signing secret: Supabase Vault, `a1_stripe_webhook_secret`
  (migration `supabase/migrations/20261222141500_a1_webhook_secret.sql`).
- One-time setup: record a one-hour token hash (purpose `a1-webhook-setup`) in `a1_integration_keys`, then
  POST /api/stripe/webhook-setup with header `x-setup-token`. It answers 404 when no token is waiting.
- If the payment page can't open, the move still goes in as a request marked "NO DEPOSIT WITH THIS REQUEST" (Dec 23, 2026):
  no days are held, so check Stripe before asking for a deposit. The backup copy in Netlify Forms leaves first, and counts
  as sent only once Netlify has accepted it. To undo only the later fixes: put commit 137c6c4 back on `main` (Netlify deploy
  6b2bffb0e37c25197bd6cd3c). To undo all of it: commit 3826bfa (Netlify deploy 6b2a86f6339f3710c27822dc).
- When HURKL is getting too many requests, the form asks the customer to call 971-777-6660 instead of failing silently.
- The chat tells HURKL which visitor is writing (Netlify's own address for them), so one visitor can't use up Mason's day.
- Test: `node --test tests/*.test.*`. Then hold a far-off date, stop on Stripe's page, and cancel the hold.
- Undo: put `hurkl-backup/2026-12-22-before-deposits` back on `main` (Netlify deploy 6b2a7f3c3d5d9739248705c3).
