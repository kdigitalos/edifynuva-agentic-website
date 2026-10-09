import assert from 'node:assert/strict';
import test, { beforeEach, afterEach } from 'node:test';
import handler from '../api/web-chat.js';
let previousApiBase;
beforeEach(() => {
  previousApiBase = process.env.CRM_API_BASE;
  process.env.CRM_API_BASE = 'http://127.0.0.1:4100/api';
});
afterEach(() => {
  if (previousApiBase !== undefined) process.env.CRM_API_BASE = previousApiBase;
  else delete process.env.CRM_API_BASE;
});


function request(body, host = 'test.edifynuva.com') {
  return {
    method: 'POST',
    headers: { host, origin: `https://${host}` },
    socket: { remoteAddress: `web-chat-test-${Math.random()}` },
    body
  };
}

function response() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(value) { this.statusCode = value; return this; },
    json(value) { this.body = value; return this; }
  };
}

test('proxies human messages without exposing the CRM key', async () => {
  const previousKey = process.env.CRM_INTAKE_KEY;
  const previousFetch = globalThis.fetch;
  process.env.CRM_INTAKE_KEY = 'server-only-crm-key';
  let upstream;
  globalThis.fetch = async (url, options) => {
    upstream = { url, options };
    return { ok: true, status: 201, async json() { return { ok: true }; } };
  };
  try {
    const res = response();
    await handler(request({
      action: 'send',
      token: 'A'.repeat(43),
      body: 'Can you explain the next step?'
    }), res);
    assert.equal(res.statusCode, 200);
    assert.equal(upstream.url, 'http://127.0.0.1:4100/api/website-chat/send');
    assert.equal(upstream.options.headers['X-Intake-Key'], 'server-only-crm-key');
    assert.equal(upstream.options.headers['X-Chat-Token'], 'A'.repeat(43));
    assert.equal(JSON.stringify(res.body).includes('server-only-crm-key'), false);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey) process.env.CRM_INTAKE_KEY = previousKey;
    else delete process.env.CRM_INTAKE_KEY;
  }
});

test('human chat proxy is callable from production', async () => {
  const previousKey = process.env.CRM_INTAKE_KEY;
  delete process.env.CRM_INTAKE_KEY;
  try {
    const res = response();
    await handler(request({ action: 'poll', token: 'A'.repeat(43) }, 'www.edifynuva.com'), res);
    // Production clears the host gate and reaches the CRM configuration check.
    assert.notEqual(res.statusCode, 404);
    assert.equal(res.statusCode, 503);
  } finally {
    if (previousKey) process.env.CRM_INTAKE_KEY = previousKey;
  }
});

test('human chat proxy is not callable from an unapproved host', async () => {
  const res = response();
  await handler(request({ action: 'poll', token: 'A'.repeat(43) }, 'staging.edifynuva.com'), res);
  assert.equal(res.statusCode, 404);
});

test('rejects malformed visitor session tokens', async () => {
  const previousKey = process.env.CRM_INTAKE_KEY;
  process.env.CRM_INTAKE_KEY = 'server-only-crm-key';
  try {
    const res = response();
    await handler(request({ action: 'poll', token: 'short' }), res);
    assert.equal(res.statusCode, 400);
  } finally {
    if (previousKey) process.env.CRM_INTAKE_KEY = previousKey;
    else delete process.env.CRM_INTAKE_KEY;
  }
});
