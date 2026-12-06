import test from "node:test";
import assert from "node:assert/strict";
import setupHandler, { WEBHOOK_URL } from "../netlify/functions/stripe-webhook-setup.mjs";

const TOKEN = "setup-token-that-is-at-least-32-characters-long";

function withEnv(t, values, fetchImpl) {
  const originalFetch = globalThis.fetch;
  const originalNetlify = globalThis.Netlify;
  t.after(() => {
    globalThis.fetch = originalFetch;
    globalThis.Netlify = originalNetlify;
  });
  globalThis.Netlify = { env: { get: (name) => values[name] || "" } };
  globalThis.fetch = fetchImpl || (async () => { throw new Error("no network in tests"); });
}

const req = (token) => new Request(`https://a-1bestmoving.netlify.app/api/stripe/webhook-setup?token=${token}`);

test("setup is hidden without the right token", async (t) => {
  withEnv(t, { A1_SETUP_TOKEN: TOKEN, STRIPE_SECRET_KEY: "sk_test_x" });
  assert.equal((await setupHandler(req("wrong"))).status, 404);
  withEnv(t, { STRIPE_SECRET_KEY: "sk_test_x" });
  assert.equal((await setupHandler(req(TOKEN))).status, 404);
});

test("setup refuses once the webhook secret is stored", async (t) => {
  withEnv(t, { A1_SETUP_TOKEN: TOKEN, STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x" });
  assert.equal((await setupHandler(req(TOKEN))).status, 409);
});

test("setup never makes a second endpoint for the same address", async (t) => {
  let posts = 0;
  withEnv(t, { A1_SETUP_TOKEN: TOKEN, STRIPE_SECRET_KEY: "sk_test_x" }, async (url, init = {}) => {
    if (init.method === "POST") posts++;
    return new Response(JSON.stringify({ data: [{ id: "we_old", url: WEBHOOK_URL, livemode: true }] }));
  });
  const res = await setupHandler(req(TOKEN));
  assert.equal(res.status, 409);
  assert.equal(posts, 0);
});

test("setup creates the endpoint for both checkout events and returns its secret once", async (t) => {
  let form;
  withEnv(t, { A1_SETUP_TOKEN: TOKEN, STRIPE_SECRET_KEY: "sk_test_x" }, async (url, init = {}) => {
    if (init.method === "POST") {
      form = new URLSearchParams(init.body);
      assert.equal(init.headers.Authorization, "Bearer sk_test_x");
      return new Response(JSON.stringify({
        id: "we_new", livemode: false, secret: "whsec_new",
        enabled_events: ["checkout.session.completed", "checkout.session.expired"],
      }));
    }
    return new Response(JSON.stringify({ data: [] }));
  });
  const res = await setupHandler(req(TOKEN));
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.signingSecret, "whsec_new");
  assert.equal(form.get("url"), "https://a-1bestmoving.netlify.app/api/stripe/webhook");
  assert.equal(form.get("enabled_events[0]"), "checkout.session.completed");
  assert.equal(form.get("enabled_events[1]"), "checkout.session.expired");
});
