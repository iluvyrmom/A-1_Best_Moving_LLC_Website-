import test from "node:test";
import assert from "node:assert/strict";

const TOKEN = "setup-token-that-is-at-least-32-characters-long";
const ENV = { STRIPE_SECRET_KEY: "sk_live_x", A1_BOOKING_INTEGRATION_SECRET: "integration-secret-that-is-at-least-32-characters" };
let n = 0;

const runLazy = (t, hurkl) => run(t, { hurklRaw: hurkl });

// Fresh copies each time, so one test's remembered secret never reaches the next.
async function run(t, { env = ENV, token = TOKEN, method = "POST", hurkl = {}, hurklRaw, endpoints = [], created } = {}) {
  const originalFetch = globalThis.fetch, originalNetlify = globalThis.Netlify;
  t.after(() => { globalThis.fetch = originalFetch; globalThis.Netlify = originalNetlify; });
  globalThis.Netlify = { env: { get: (name) => env[name] || "" } };
  const log = [];
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).includes("/functions/v1/a1-bookings")) {
      const body = JSON.parse(init.body);
      log.push(body.operation);
      const answer = hurklRaw && body.operation in hurklRaw ? hurklRaw[body.operation] : { setup_begin: { ok: true }, webhook_secret: { secret: "" }, store_webhook_secret: { stored: true }, ...hurkl }[body.operation];
      if (body.operation === "store_webhook_secret") log.push(body.secret);
      return typeof answer === "number" ? Response.json({ error: "x" }, { status: answer }) : Response.json(answer);
    }
    log.push(`${init.method || "GET"} ${new URL(url).pathname}`);
    if (init.method === "POST") {
      log.push(String(init.body));
      return Response.json(created || { id: "we_new", livemode: true, secret: "whsec_new_secret_value_1", enabled_events: ["checkout.session.completed", "checkout.session.expired"] });
    }
    return Response.json(init.method === "DELETE" ? { deleted: true } : { data: endpoints });
  };
  const { default: handler } = await import(`../netlify/functions/stripe-webhook-setup.mjs?fresh=${++n}`);
  const res = await handler(new Request("https://a-1bestmoving.netlify.app/api/stripe/webhook-setup", { method, headers: token ? { "x-setup-token": token } : {} }));
  return { status: res.status, text: await res.text(), log };
}

test("setup is hidden without a token HURKL accepts", async (t) => {
  assert.equal((await run(t, { token: "" })).status, 404);
  assert.equal((await run(t, { method: "GET" })).status, 404);
  const refused = await run(t, { hurkl: { setup_begin: 404 } });
  assert.equal(refused.status, 404);
  assert.deepEqual(refused.log, ["setup_begin"]);
});

test("setup only runs with a live Stripe key", async (t) => {
  const r = await run(t, { env: { ...ENV, STRIPE_SECRET_KEY: "sk_test_x" } });
  assert.equal(r.status, 409);
  assert.ok(!r.log.some((l) => l.includes("/v1/webhook_endpoints")));
});

test("setup never makes a second endpoint for the same address", async (t) => {
  const r = await run(t, { endpoints: [{ id: "we_old", url: "https://a-1bestmoving.netlify.app/api/stripe/webhook", livemode: true }] });
  assert.equal(r.status, 409);
  assert.ok(!r.log.includes("POST /v1/webhook_endpoints"));
});

test("setup stores the signing secret in HURKL and never returns it", async (t) => {
  const r = await run(t);
  assert.equal(r.status, 201);
  assert.ok(r.log.includes("whsec_new_secret_value_1"));
  assert.ok(!r.text.includes("whsec_"));
  const form = new URLSearchParams(r.log.find((l) => l.startsWith("url=")));
  assert.equal(form.get("enabled_events[0]"), "checkout.session.completed");
  assert.equal(form.get("enabled_events[1]"), "checkout.session.expired");
});

test("if the secret can't be stored, the new endpoint is taken back out", async (t) => {
  const r = await run(t, { hurkl: { store_webhook_secret: 502 } });
  assert.equal(r.status, 502);
  assert.ok(r.log.includes("DELETE /v1/webhook_endpoints/we_new"));
});

test("checkout stays closed until the signing secret is stored, and opens no hold", async (t) => {
  await run(t, { token: "" });
  const ops = [];
  globalThis.fetch = async (url, init) => { ops.push(JSON.parse(init.body).operation); return Response.json({ secret: "" }); };
  const { default: checkout } = await import(`../netlify/functions/create-checkout-session.mjs?fresh=${++n}`);
  const res = await checkout(new Request("https://a-1bestmoving.netlify.app/api/create-checkout-session", { method: "POST", body: JSON.stringify({ hoursRequested: "4 hours" }) }));
  assert.equal(res.status, 503);
  assert.deepEqual(ops, ["webhook_secret"]);
});

test("a lost store reply never leaves a saved secret without its webhook", async (t) => {
  // The first read (before setup) is empty; the read after the lost reply finds the new secret.
  let reads = 0;
  const hurkl = { store_webhook_secret: 502, get webhook_secret() { return { secret: reads++ ? "whsec_new_secret_value_1" : "" }; } };
  const r = await runLazy(t, hurkl);
  assert.equal(r.status, 201);
  assert.ok(!r.log.some((l) => l.startsWith("DELETE")));
});

async function checkoutWith(t, stripe, hold = {}) {
  await run(t, { token: "" });
  const ops = [], calls = [];
  globalThis.Netlify = { env: { get: (name) => ({ ...ENV, STRIPE_WEBHOOK_SECRET: "whsec_x" })[name] || "" } };
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).includes("/functions/v1/a1-bookings")) {
      const op = JSON.parse(init.body).operation;
      ops.push(op);
      return Response.json(op === "hold" ? { reservationId: "r1", requestedDates: ["2027-01-10"], customerEmail: "a@example.com", ...hold } : { ok: true });
    }
    calls.push(`${init.method || "GET"} ${new URL(url).pathname}`);
    return stripe();
  };
  const { default: checkout } = await import(`../netlify/functions/create-checkout-session.mjs?fresh=${++n}`);
  const res = await checkout(new Request("https://a-1bestmoving.netlify.app/api/create-checkout-session", { method: "POST", body: JSON.stringify({ hoursRequested: "4 hours" }) }));
  return { status: res.status, ops, calls };
}

test("a failed look-up of an open payment page keeps the hold and opens no second page", async (t) => {
  const r = await checkoutWith(t, () => Response.json({ error: {} }, { status: 500 }), { stripeCheckoutSessionId: "cs_live_open" });
  assert.equal(r.status, 502);
  assert.deepEqual(r.ops, ["hold"]);
  assert.ok(!r.calls.some((c) => c.startsWith("POST")));
});

test("a hold is dropped only when Stripe clearly refused", async (t) => {
  const fail = (status, type) => () => Response.json({ error: { type } }, { status });
  assert.deepEqual((await checkoutWith(t, fail(400, "idempotency_error"))).ops, ["hold"]);
  assert.deepEqual((await checkoutWith(t, fail(409, "idempotency_error"))).ops, ["hold"]);
  assert.deepEqual((await checkoutWith(t, fail(500, "api_error"))).ops, ["hold"]);
  assert.deepEqual((await checkoutWith(t, fail(400, "invalid_request_error"))).ops, ["hold", "cancel"]);
});
