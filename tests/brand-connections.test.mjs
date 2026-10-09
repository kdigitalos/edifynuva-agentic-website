import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { crmApiBase } from '../lib/crm-config.js';
import intake from '../api/intake.js';
import webChat from '../api/web-chat.js';

function response() {
  return {
    statusCode: 200, setHeader() {},
    status(value) { this.statusCode = value; return this; },
    json(value) { this.body = value; return this; }
  };
}

test('CRM configuration requires an explicit valid endpoint', () => {
  for (const value of ['', 'not-a-url', 'http://crm.example.test/api', 'https://user:password@crm.example.test/api', 'https://crm.example.test/api?token=secret']) {
    assert.equal(crmApiBase({ CRM_API_BASE: value }), null);
  }
  assert.equal(crmApiBase({ CRM_API_BASE: 'http://127.0.0.1:4100/api/' }), 'http://127.0.0.1:4100/api');
  assert.equal(crmApiBase({ CRM_API_BASE: 'https://crm.example.test/api' }), 'https://crm.example.test/api');
});

test('missing CRM endpoint never dispatches learner details or chat tokens', async () => {
  const previousBase = process.env.CRM_API_BASE;
  const previousKey = process.env.CRM_INTAKE_KEY;
  const previousFetch = globalThis.fetch;
  delete process.env.CRM_API_BASE;
  process.env.CRM_INTAKE_KEY = 'synthetic-test-key';
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('Unexpected dispatch'); };
  try {
    for (const [handler, body] of [
      [intake, { name: 'Synthetic Learner', phone: '+91 0000000000', phoneCountryCode: '+91' }],
      [webChat, { action: 'send', token: 'A'.repeat(43), body: 'Sample question' }]
    ]) {
      const res = response();
      await handler({ method: 'POST', headers: { host: '127.0.0.1:4200', origin: 'http://127.0.0.1:4200' }, socket: { remoteAddress: `configuration-test-${Math.random()}` }, body }, res);
      assert.equal(res.statusCode, 503);
      assert.equal(res.body.ok, false);
    }
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousBase !== undefined) process.env.CRM_API_BASE = previousBase; else delete process.env.CRM_API_BASE;
    if (previousKey !== undefined) process.env.CRM_INTAKE_KEY = previousKey; else delete process.env.CRM_INTAKE_KEY;
  }
});

test('learner sign-in remains on the Nuva website until its own portal is connected', () => {
  const dom = new JSDOM(readFileSync(new URL('../signin.html', import.meta.url), 'utf8'), {
    url: 'http://127.0.0.1:4200/signin.html', runScripts: 'dangerously'
  });
  try {
    const { document, Event, MouseEvent } = dom.window;
    assert.match(document.getElementById('signin-error').textContent, /not yet connected for Edify Nuva/);
    document.getElementById('signin-email').value = 'sample@example.test';
    const event = new Event('submit', { bubbles: true, cancelable: true });
    document.getElementById('signin-form').dispatchEvent(event);
    assert.equal(event.defaultPrevented, true);
    document.querySelectorAll('[data-oauth]').forEach(button => {
      const click = new MouseEvent('click', { bubbles: true, cancelable: true });
      button.dispatchEvent(click);
      assert.equal(click.defaultPrevented, true);
    });
    assert.equal(dom.window.location.href, 'http://127.0.0.1:4200/signin.html');
  } finally { dom.window.close(); }
});
