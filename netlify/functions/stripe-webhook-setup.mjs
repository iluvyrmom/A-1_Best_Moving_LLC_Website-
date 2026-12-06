// One-time setup (Dec 6, 2026): creates A-1's Stripe webhook endpoint with the
// Stripe key already stored in Netlify, and returns its signing secret once so it
// can be stored as STRIPE_WEBHOOK_SECRET. Locked by A1_SETUP_TOKEN, refuses to run
// twice, and is removed in the very next deploy.
import { timingSafeEqual } from "node:crypto";
import { A1_SITE_URL, json, runtimeEnv } from "./_shared/runtime.mjs";
import {
  createStripeWebhookEndpoint,
  findStripeWebhookEndpoint,
} from "./_shared/stripe.mjs";

export const WEBHOOK_URL = `${A1_SITE_URL}/api/stripe/webhook`;
export const WEBHOOK_EVENTS = ["checkout.session.completed", "checkout.session.expired"];

function tokenMatches(given, expected) {
  const a = Buffer.from(String(given));
  const b = Buffer.from(String(expected));
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(request) {
  const setupToken = runtimeEnv("A1_SETUP_TOKEN");
  const given = new URL(request.url).searchParams.get("token") || "";
  if (!setupToken || setupToken.length < 32 || !tokenMatches(given, setupToken)) {
    return json(404, { error: "Not found." });
  }
  if (runtimeEnv("STRIPE_WEBHOOK_SECRET")) {
    return json(409, { error: "Webhook is already configured." });
  }
  const stripeSecret = runtimeEnv("STRIPE_SECRET_KEY");
  if (!stripeSecret) return json(503, { error: "Stripe key is missing." });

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
    return json(201, {
      endpointId: endpoint.id,
      livemode: endpoint.livemode,
      events: endpoint.enabled_events,
      signingSecret: endpoint.secret,
    });
  } catch (error) {
    console.error("A-1 webhook setup failed", { status: error?.status });
    return json(502, { error: "Stripe webhook setup failed." });
  }
}

export const config = { path: "/api/stripe/webhook-setup" };
