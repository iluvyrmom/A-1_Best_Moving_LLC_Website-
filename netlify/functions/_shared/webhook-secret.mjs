import { callHurklBooking } from "./hurkl-bookings.mjs";
import { runtimeEnv } from "./runtime.mjs";

const KEEP_MS = 10 * 60_000;
let cached = "";
let cachedAt = 0;

// Stripe's webhook signing secret: a Netlify setting when there is one, otherwise HURKL's vault. Kept in memory
// only, never logged. Empty means deposits are not set up yet.
export async function webhookSigningSecret() {
  const fromEnv = runtimeEnv("STRIPE_WEBHOOK_SECRET");
  if (fromEnv) return fromEnv;
  if (cached && Date.now() - cachedAt < KEEP_MS) return cached;
  try {
    const { secret } = await callHurklBooking("webhook_secret");
    if (typeof secret === "string" && secret.startsWith("whsec_")) {
      cached = secret;
      cachedAt = Date.now();
    }
  } catch (error) {
    console.error("A-1 webhook secret could not be read", { status: error?.status });
  }
  return cached;
}
