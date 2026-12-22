// a1-bookings: A-1 Best Moving website <-> HURKL booking database (Dec 6, 2026).
// Called only by the A-1 Netlify functions (create-checkout-session, stripe-webhook,
// booking-status) with "Authorization: Bearer <A1_BOOKING_INTEGRATION_SECRET>".
// Wraps the existing service-role-only SQL functions; holds no Stripe API keys. Stripe's webhook signing secret is
// kept in Vault and handed only to the website's own server functions (Dec 22, 2026).
import { createClient } from "jsr:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SESSION = /^cs_[A-Za-z0-9_]{1,250}$/;

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function text(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function sameHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

let cachedHash: { value: string; at: number } | null = null;
async function expectedHash(): Promise<string> {
  if (cachedHash && Date.now() - cachedHash.at < 60_000) return cachedHash.value;
  const { data, error } = await supabase
    .from("a1_integration_keys")
    .select("key_sha256")
    .eq("purpose", "a1-website")
    .maybeSingle();
  if (error || !data) throw new Error("integration key missing");
  cachedHash = { value: data.key_sha256, at: Date.now() };
  return data.key_sha256;
}

// Customer-safe messages for the database's own checks.
function dbError(error: { code?: string; message?: string }) {
  const message = error.message || "";
  if (error.code === "P0001") {
    return json(409, { error: "One or more of those days was just booked. Please pick another day." });
  }
  if (error.code === "23505") {
    return json(409, { error: "This booking was already started. Please refresh the page and try again." });
  }
  if (error.code === "22023") {
    const known: Record<string, string> = {
      "email is required for confirmation and receipt": "Please add your email so we can send your receipt.",
      "choose between 1 and 14 move days": "Please choose between 1 and 14 move days.",
      "requested move days must be unique": "Please choose each move day once.",
      "requested move day is outside the booking window": "Please choose a move day within the next 120 days.",
    };
    return json(400, { error: known[message] || "Please check your booking details and try again." });
  }
  console.error("a1-bookings database error", { code: error.code });
  return json(502, { error: "Booking service is temporarily unavailable." });
}

async function hold(body: Record<string, unknown>) {
  const requestId = text(body.requestId, 64);
  if (!UUID.test(requestId)) return json(400, { error: "Please refresh the page and try again." });
  const email = text(body.email, 254);
  const dates = Array.isArray(body.moveDates)
    ? body.moveDates.map((d) => text(d, 10)).filter((d) => DATE.test(d))
    : [];
  if (!email || !email.includes("@")) return json(400, { error: "Please add your email so we can send your receipt." });
  if (dates.length < 1) return json(400, { error: "Please choose at least one move day." });

  try {
    if (await tooManyHolds(requestId, email, dates.length)) {
      return json(429, { error: "Booking is busy right now. Please try again in 30 minutes, or call us and Mason will book your day." });
    }
  } catch {
    return json(502, { error: "Booking service is temporarily unavailable." });
  }

  const access = [text(body.access, 300), text(body.parking, 300) && `Parking: ${text(body.parking, 300)}`]
    .filter(Boolean).join("; ");
  const notes = [
    text(body.crewSize, 20) && `Crew size: ${text(body.crewSize, 20)}`,
    text(body.hoursRequested, 20) && `Hours requested: ${text(body.hoursRequested, 20)}`,
    text(body.notes, 2000),
  ].filter(Boolean).join("; ");

  const { data, error } = await supabase.rpc("create_a1_booking_hold", {
    p_public_request_id: requestId,
    p_name: text(body.name, 200),
    p_phone: text(body.phone, 40),
    p_email: email,
    p_pickup_address: text(body.from, 500),
    p_destination_address: text(body.to, 500),
    p_requested_dates: dates,
    p_preferred_time: text(body.preferredTime, 100),
    p_property_type: null,
    p_access_notes: access || null,
    p_notes: notes || null,
  });
  if (error) return dbError(error);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.reservation_id) return json(502, { error: "Booking service is temporarily unavailable." });

  const { data: reservation, error: readError } = await supabase
    .from("booking_reservations")
    .select("requested_dates")
    .eq("id", row.reservation_id)
    .single();
  if (readError) return dbError(readError);

  return json(200, {
    reservationId: row.reservation_id,
    requestedDates: reservation.requested_dates,
    customerEmail: email,
    expiresAt: row.expires_at,
    stripeCheckoutSessionId: row.stripe_checkout_session_id || null,
  });
}

// The owner hears about every paid deposit once (owner app alert; owner_escalations' insert trigger sends the push).
async function tellOwner(reservationId: string, amountCents: number) {
  const { data: r, error: readError } = await supabase.from("booking_reservations")
    .select("company_id, requested_dates, leads(name, phone)").eq("id", reservationId).maybeSingle();
  if (!r) return console.error("a1-bookings owner alert: booking not readable", { code: readError?.code });
  const lead = (Array.isArray(r.leads) ? r.leads[0] : r.leads) as { name?: string; phone?: string } | null;
  const { error } = await supabase.from("owner_escalations").insert({
    company_id: r.company_id,
    reason: "owner_review_requested",
    status: "open",
    source_ref: `a1_deposit:${reservationId}`,
    customer_summary: `Deposit paid: $${(amountCents / 100).toFixed(2)} from ${lead?.name || "a customer"}${lead?.phone ? ` (${lead.phone})` : ""}. Move day${r.requested_dates.length === 1 ? "" : "s"}: ${r.requested_dates.join(", ")}.`,
  });
  if (error) console.error("a1-bookings owner alert failed", { code: error.code });
}

// Stripe took the money but the booking could not be confirmed (its hold was cancelled or lapsed). The owner is told
// once per payment, so he can rebook or refund; Stripe keeps retrying in case it was only a brief outage.
async function tellOwnerUnmatched(reservationId: string, sessionId: string, amountCents: number) {
  const { data: r } = await supabase.from("booking_reservations")
    .select("company_id, requested_dates, status, leads(name, phone)").eq("id", reservationId).maybeSingle();
  const { data: co } = r ? { data: { id: r.company_id } } : await supabase.from("companies").select("id").eq("website_slug", "a1-best-moving").maybeSingle();
  if (!co) return console.error("a1-bookings unmatched payment: company not readable");
  const lead = (Array.isArray(r?.leads) ? r?.leads[0] : r?.leads) as { name?: string; phone?: string } | null | undefined;
  const { error } = await supabase.from("owner_escalations").insert({
    company_id: co.id,
    reason: "owner_review_requested",
    status: "open",
    source_ref: `a1_deposit_unmatched:${sessionId}`,
    customer_summary: `[Deposit needs you] $${(amountCents / 100).toFixed(2)} was paid by ${lead?.name || "a customer"}${lead?.phone ? ` (${lead.phone})` : ""} after the date hold ended${r?.requested_dates?.length ? `: ${r.requested_dates.join(", ")}` : ""}. Please rebook the day or refund it in Stripe.`,
  });
  if (error && error.code !== "23505") console.error("a1-bookings unmatched alert failed", { code: error.code });
}

const MAX_OPEN_HOLDS = 10; // every customer together
const MAX_OPEN_HOLDS_PER_EMAIL = 3;
const MAX_HELD_DAYS = 28; // of the 120-day window, so unpaid holds can never fill the calendar

// Unpaid holds block real dates, so only a few may be open at once.
async function tooManyHolds(requestId: string, email: string, newDays: number): Promise<boolean> {
  const { data, error } = await supabase.from("booking_reservations")
    .select("id, requested_dates, leads(email)").eq("status", "payment_pending").gt("expires_at", new Date().toISOString())
    .neq("public_request_id", requestId).limit(MAX_OPEN_HOLDS);
  if (error) throw new Error("holds not readable");
  const mine = (data || []).filter((r) => {
    const l = (Array.isArray(r.leads) ? r.leads[0] : r.leads) as { email?: string } | null;
    return (l?.email || "").toLowerCase() === email.toLowerCase();
  }).length;
  const heldDays = (data || []).reduce((n, r) => n + (r.requested_dates?.length || 0), 0);
  return heldDays + newDays > MAX_HELD_DAYS || (data || []).length >= MAX_OPEN_HOLDS || mine >= MAX_OPEN_HOLDS_PER_EMAIL;
}

async function call(fn: string, args: Record<string, unknown>) {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) return dbError(error);
  return json(200, { ok: true, result: data });
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json(405, { error: "Method not allowed." });

  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  try {
    if (token.length < 32 || !sameHex(await sha256Hex(token), await expectedHash())) {
      return json(401, { error: "Unauthorized." });
    }
  } catch {
    return json(503, { error: "Booking service is not configured." });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 30_000) return json(413, { error: "Request is too large." });
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "Invalid request body." });
  }

  const reservationId = text(body.reservationId, 64);
  const sessionId = text(body.sessionId, 255);
  const needsReservation = ["attach", "cancel", "confirm", "expire"].includes(String(body.operation));
  if (needsReservation && !UUID.test(reservationId)) return json(400, { error: "Invalid reservation." });

  switch (body.operation) {
    case "hold":
      return hold(body);
    case "attach": {
      if (!SESSION.test(sessionId)) return json(400, { error: "Invalid checkout session." });
      const expiresAt = new Date(text(body.expiresAt, 40));
      if (Number.isNaN(expiresAt.getTime())) return json(400, { error: "Invalid expiry." });
      const { data, error } = await supabase.rpc("attach_a1_stripe_session", {
        p_reservation_id: reservationId,
        p_checkout_session_id: sessionId,
        p_expires_at: expiresAt.toISOString(),
      });
      if (error) return dbError(error);
      if (data !== true) return json(409, { error: "Reservation is no longer awaiting payment." });
      return json(200, { ok: true });
    }
    case "cancel":
      return call("cancel_a1_booking_hold", {
        p_reservation_id: reservationId,
        p_reason: text(body.reason, 200) || "checkout creation failed",
      });
    case "confirm": {
      const eventId = text(body.eventId, 255);
      const amount = Number(body.amountCents);
      if (!eventId.startsWith("evt_") || !SESSION.test(sessionId) || !Number.isInteger(amount)) {
        return json(400, { error: "Invalid payment confirmation." });
      }
      const { data, error } = await supabase.rpc("confirm_a1_booking_payment", {
        p_stripe_event_id: eventId,
        p_reservation_id: reservationId,
        p_checkout_session_id: sessionId,
        p_payment_intent_id: text(body.paymentIntentId, 255),
        p_amount_cents: amount,
        p_currency: text(body.currency, 10).toLowerCase(),
      });
      if (error) {
        console.error("a1-bookings paid deposit not confirmed", { code: error.code });
        // 22023 is the booking itself saying no (hold ended, or the day now belongs to someone else). Any other error
        // may be a brief fault that Stripe's retry clears, so the owner is not told to rebook or refund for those.
        if (error.code === "22023" || error.code === "P0002") {
          await tellOwnerUnmatched(reservationId, sessionId, amount).catch(() => console.error("a1-bookings unmatched alert failed"));
        }
        return dbError(error);
      }
      const row = Array.isArray(data) ? data[0] : data;
      // The payment is already saved, so a failed alert is logged and never makes Stripe send the payment again.
      if (row?.newly_confirmed) await tellOwner(reservationId, amount).catch(() => console.error("a1-bookings owner alert failed"));
      return json(200, { ok: true });
    }
    case "expire": {
      const eventId = text(body.eventId, 255);
      if (!eventId.startsWith("evt_") || !SESSION.test(sessionId)) {
        return json(400, { error: "Invalid expiry event." });
      }
      return call("expire_a1_booking_hold", {
        p_stripe_event_id: eventId,
        p_reservation_id: reservationId,
        p_checkout_session_id: sessionId,
      });
    }
    case "status": {
      if (!SESSION.test(sessionId)) return json(400, { error: "Invalid checkout session." });
      const { data, error } = await supabase.rpc("a1_booking_status", { p_checkout_session_id: sessionId });
      if (error) return dbError(error);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return json(404, { error: "Booking was not found." });
      return json(200, {
        status: row.status,
        requestedDates: row.requested_dates,
        amountCents: row.amount_cents,
        currency: row.currency,
      });
    }
    case "setup_begin": {
      const { data, error } = await supabase.rpc("a1_use_setup_token", { p_sha256: await sha256Hex(text(body.token, 200)) });
      if (error) return dbError(error);
      return data === true ? json(200, { ok: true }) : json(404, { error: "Not found." });
    }
    case "store_webhook_secret": {
      const { data, error } = await supabase.rpc("a1_store_webhook_secret", { p_secret: text(body.secret, 300) });
      if (error) return dbError(error);
      return json(200, { stored: data === true });
    }
    case "webhook_secret": {
      const { data, error } = await supabase.rpc("a1_webhook_secret");
      if (error) return dbError(error);
      return json(200, { secret: typeof data === "string" ? data : "" });
    }
    default:
      return json(400, { error: "Unknown operation." });
  }
});
