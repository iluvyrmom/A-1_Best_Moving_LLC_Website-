// A customer's move request must reach A-1 even when the deposit page or HURKL can't be reached.
//
// Dec 23, 2026: a move of 4 hours or more was saved nowhere when the payment page was closed, and the backup copy
// (Netlify Forms) left only after everything else had already worked. These tests press the button on the quote form
// with each part switched off in turn and look at what leaves the page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const mainPath = path.join(__dirname, '..', 'main.js');
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Presses "send" on the quote form. `answers` holds the reply of each service, or 'down' for no connection.
 *  `between` changes the form after the first press, as a customer correcting it would. */
async function sendMove(hours, answers, presses = 1, between = {}) {
  const sent = [];
  let openedPage = '';
  const button = { disabled: false, textContent: 'Pay Deposit & Reserve' };
  const message = { textContent: '', classList: { add() {}, remove() {} }, scrollIntoView() {} };
  const fields = { 'form-name': 'quote-estimate', name: 'Dana Test', phone: '5035550100', email: 'dana@example.test',
    move_dates: '2027-01-10,2027-01-11', hours_requested: hours, payment_state: 'checkout_started', notes: 'Piano' };
  let submit;
  const form = { fields, querySelector: () => button, addEventListener: (type, l) => { if (type === 'submit') submit = l; } };
  const storage = new Map();
  const listeners = {};
  const context = {
    window: { crypto: { randomUUID: () => '00000000-0000-4000-8000-000000000001' }, location: { search: '', assign: (url) => { openedPage = url; } } },
    document: {
      body: { classList: { contains: () => true }, appendChild() {} },
      addEventListener: (type, l) => { (listeners[type] ||= []).push(l); },
      querySelector: (selector) => (selector === '#quote-form' ? form : null),
      querySelectorAll: () => [],
      getElementById: (id) => (id === 'payment-message' ? message : null),
      createElement: () => ({}),
    },
    localStorage: { getItem: () => null, setItem() {} },
    sessionStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) },
    FormData: class extends Map { constructor(f) { super(Object.entries(f.fields)); } },
    fetch: async (url, options) => {
      const service = url === '/quote' ? 'backup' : url.endsWith('/submit-lead') ? 'request' : 'payment';
      sent.push({ service, body: options.body });
      const answer = answers[service] ?? 200;
      if (answer === 'down') throw new TypeError('Failed to fetch');
      return { ok: answer < 300, status: answer, json: async () => (answer < 300 ? { received: true, checkoutUrl: 'https://pay.example.test/' } : { error: `Refused ${answer}` }) };
    },
    setTimeout, clearTimeout, Promise, URLSearchParams, AbortController, console,
  };
  vm.runInNewContext(fs.readFileSync(mainPath, 'utf8'), context, { filename: mainPath });
  for (const l of listeners.DOMContentLoaded || []) l();
  for (let i = 0; i < presses; i += 1) { submit({ preventDefault() {} }); await settle(); Object.assign(fields, between); }
  return { services: sent.map((s) => s.service), sent, openedPage, message: message.textContent, button };
}

for (const down of [503, 502, 'down']) {
  test(`a 4-hour move still reaches A-1 when the payment page is closed (${down})`, async () => {
    const r = await sendMove('4 hours', { payment: down });
    assert.deepEqual(r.services, ['backup', 'payment', 'request']);
    const request = JSON.parse(r.sent[2].body);
    assert.equal(request.name, 'Dana Test');
    assert.match(request.notes, /NO DEPOSIT WITH THIS REQUEST.*Check Stripe.*2027-01-10, 2027-01-11.*Piano/);
    assert.match(r.message, /no deposit came with this request and your days are not held yet/);
    assert.equal(r.button.disabled, true);
  });
}

test('a 4-hour move opens the payment page as before, and sends no second request', async () => {
  const r = await sendMove('4 hours', { payment: 201 });
  assert.deepEqual(r.services, ['backup', 'payment']);
  assert.equal(new URLSearchParams(r.sent[0].body).get('form-name'), 'quote-estimate');
  assert.equal(r.openedPage, 'https://pay.example.test/');
});

test('a day that is already taken, or a mistake in the form, is shown to the customer and not sent in', async () => {
  for (const status of [400, 409]) {
    const r = await sendMove('4 hours', { payment: status });
    assert.deepEqual(r.services, ['backup', 'payment']);
    assert.equal(r.message, `Refused ${status}`);
    assert.equal(r.button.disabled, false);
  }
});

test('a 2-hour move goes straight in with no payment', async () => {
  const r = await sendMove('2 hours', {});
  assert.deepEqual(r.services, ['backup', 'request']);
  assert.doesNotMatch(JSON.parse(r.sent[1].body).notes, /DEPOSIT/);
  assert.match(r.message, /Mason will confirm your day and crew/);
});

test('the backup copy leaves even when HURKL is down, and only once however often the button is pressed', async () => {
  for (const hours of ['2 hours', '4 hours']) {
    const r = await sendMove(hours, { payment: 503, request: 502 }, 3);
    assert.equal(r.services[0], 'backup');
    assert.equal(r.services.filter((s) => s === 'backup').length, 1);
    assert.equal(r.message, 'Refused 502');
    assert.equal(r.button.disabled, false);
  }
});

test('a backup copy that could not leave, or was not accepted, is tried again on the next press', async () => {
  for (const backup of ['down', 404, 429, 500]) {
    const r = await sendMove('2 hours', { backup, request: 502 }, 2);
    assert.deepEqual([backup, r.services.filter((s) => s === 'backup').length], [backup, 2]);
  }
});

test('a corrected phone or day sends a new backup copy', async () => {
  for (const between of [{ phone: '5035550199' }, { move_dates: '2027-01-12' }]) {
    const r = await sendMove('2 hours', { request: 502 }, 2, between);
    const copies = r.sent.filter((s) => s.service === 'backup').map((s) => new URLSearchParams(s.body));
    assert.equal(copies.length, 2);
    for (const [field, value] of Object.entries(between)) assert.equal(copies[1].get(field), value);
  }
});
