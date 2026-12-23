// The site's own server functions: what they pass on to HURKL and what the customer is told when it says no.
const test = require('node:test');
const assert = require('node:assert/strict');

/** Runs one function with a stand-in for HURKL and returns its answer and what HURKL was sent. */
async function run(name, body, { status = 200, answer = {}, headers = {} } = {}) {
  const real = globalThis.fetch;
  let seen;
  globalThis.fetch = async (url, options) => { seen = { url, ...options }; return new Response(JSON.stringify(answer), { status }); };
  try {
    const { handler } = require(`../netlify/functions/${name}.js`);
    const r = await handler({ httpMethod: 'POST', headers, body: JSON.stringify(body) });
    return { status: r.statusCode, body: JSON.parse(r.body), seen };
  } finally { globalThis.fetch = real; }
}
const MOVE = { name: 'Dana Test', phone: '5035550100' };

test('the chat tells HURKL which visitor is writing, from Netlify and never from the visitor', async () => {
  const chat = { conversationId: 'test-1', message: 'hi' };
  const r = await run('mason-chat', chat, { answer: { reply: 'Hello' }, headers: { 'x-nf-client-connection-ip': '203.0.113.7', 'x-visitor-ip': '1.1.1.1', 'x-forwarded-for': '2.2.2.2' } });
  assert.equal(r.body.reply, 'Hello');
  assert.equal(r.seen.headers['x-visitor-ip'], '203.0.113.7');
  const none = await run('mason-chat', chat, { answer: { reply: 'Hello' } });
  assert.equal('x-visitor-ip' in none.seen.headers, false);
});

test('a flooded form tells the customer to call, other trouble to try again', async () => {
  const flooded = await run('submit-lead', MOVE, { status: 429, answer: { error: 'Too many requests right now.' } });
  assert.equal(flooded.status, 429);
  assert.match(flooded.body.error, /call us at 971-777-6660/);
  for (const status of [400, 500, 503]) {
    const r = await run('submit-lead', MOVE, { status });
    assert.equal(r.status, 502);
    assert.match(r.body.error, /try again in a moment/);
  }
  assert.equal((await run('submit-lead', MOVE, { status: 201, answer: { leadId: 'x' } })).status, 201);
});
