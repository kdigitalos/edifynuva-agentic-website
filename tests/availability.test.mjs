import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../api/availability.js';

test('readiness exposes only service flags and never credentials', () => {
  const previous = { crm: process.env.CRM_INTAKE_KEY, ai: process.env.OPENAI_API_KEY, base: process.env.CRM_API_BASE };
  const res = { headers: {}, setHeader(k,v) { this.headers[k]=v; }, status(n) { this.code=n; return this; }, json(body) { this.body=body; return this; } };
  try {
    delete process.env.CRM_INTAKE_KEY;
    delete process.env.OPENAI_API_KEY;
    handler({ method: 'GET' }, res);
    assert.deepEqual(res.body, { enquiries: false, aiAdvisor: false, humanChat: false });
    process.env.CRM_INTAKE_KEY = 'private-test-key';
    process.env.OPENAI_API_KEY = 'private-ai-test-key';
    delete process.env.CRM_API_BASE;
    handler({ method: 'GET' }, res);
    assert.deepEqual(res.body, { enquiries: false, aiAdvisor: true, humanChat: false });
    process.env.CRM_API_BASE = 'http://127.0.0.1:4100/api';
    handler({ method: 'GET' }, res);
    assert.deepEqual(res.body, { enquiries: true, aiAdvisor: true, humanChat: true });
    assert.equal(res.headers['Cache-Control'], 'no-store');
    handler({ method: 'POST' }, res);
    assert.equal(res.code, 405);
  } finally {
    if (previous.crm === undefined) delete process.env.CRM_INTAKE_KEY; else process.env.CRM_INTAKE_KEY=previous.crm;
    if (previous.ai === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY=previous.ai;
    if (previous.base === undefined) delete process.env.CRM_API_BASE; else process.env.CRM_API_BASE=previous.base;
  }
});
