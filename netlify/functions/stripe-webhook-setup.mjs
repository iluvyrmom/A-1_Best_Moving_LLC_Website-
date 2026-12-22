// One-time setup (Dec 22, 2026): creates A-1's Stripe webhook with the live Stripe key already stored in Netlify and
// puts its signing secret straight into HURKL's vault. The secret is never returned or logged. Each run needs a
// one-hour, one-use token recorded in HURKL (a1_integration_keys, purpose a1-webhook-setup); with none, this is a 404.
import { callHurklBooking } from "./_shared/hurkl-bookings.mjs";
import { A1_SITE_URL, json, runtimeEnv } from "./_shared/runtime.mjs";
import { webhookSigningSecret } from "./_shared/webhook-secret.mjs";
import {
  createStripeWebhookEndpoint,
  deleteStripeWebhookEndpoint,
  findStripeWebhookEndpoint,
} from "./_shared/stripe.mjs";

export const WEBHOOK_URL = `${A1_SITE_URL}/api/stripe/webhook`;
export const WEBHOOK_EVENTS = ["checkout.session.completed", "checkout.session.expired"];

export default async function handler(request) {
  if (request.method !== "POST") return json(404, { error: "Not found." });
  const token = request.headers.get("x-setup-token") || "";
  if (token.length < 32) return json(404, { error: "Not found." });
  try {
    await callHurklBooking("setup_begin", { token });
  } catch (error) {
    return json(error?.status === 404 ? 404 : 503, { error: "Not found." });
  }

  if (await webhookSigningSecret()) return json(409, { error: "Webhook is already configured." });
  const stripeSecret = runtimeEnv("STRIPE_SECRET_KEY");
  if (!stripeSecret) return json(503, { error: "Stripe key is missing." });
  if (!/^(sk|rk)_live_/.test(stripeSecret)) return json(409, { error: "Stripe key is not a live key.", livemode: false });

  try {
    const existing = await findStripeWebhookEndpoint(stripeSecret, WEBHOOK_URL);
    if (existing) {
      return json(409, {
        error: "A webhook for this address already exists; its secret can't be read back.",
        endpointId: existing.id,
        livemode: existing.livemode,
      });
    }
    const endpoint = await createStripeWebhookEndpoint(stripeSecret, WEBHOOK_URL, WEBHOOK_EVENTS);
    let stored = false;
    try {
      stored = (await callHurklBooking("store_webhook_secret", { secret: endpoint.secret })).stored === true;
    } catch {
      // The answer was lost: look before deciding, so a saved secret never points at a deleted webhook.
      let kept;
      try {
        kept = (await callHurklBooking("webhook_secret")).secret;
      } catch {
        return json(502, {
          error: "Uncertain whether the signing secret was stored. The webhook was kept; check HURKL before opening payments.",
          endpointId: endpoint.id,
        });
      }
      stored = kept === endpoint.secret;
    }
    if (!stored) {
      // An endpoint whose secret was not kept can never be verified, so take it back out.
      await deleteStripeWebhookEndpoint(stripeSecret, endpoint.id);
      return json(502, { error: "The signing secret could not be stored; the webhook was removed." });
    }
    return json(201, { endpointId: endpoint.id, livemode: endpoint.livemode, events: endpoint.enabled_events, stored });
  } catch (error) {
    console.error("A-1 webhook setup failed", { status: error?.status });
    return json(502, { error: "Stripe webhook setup failed.", stripeStatus: error?.status });
  }
}

export const config = { path: "/api/stripe/webhook-setup" };
