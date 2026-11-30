import assert from 'node:assert/strict';
import test from 'node:test';
import handler, { buildOpenAIRequest } from '../api/sales-agent.js';
import catalog from '../data/program-catalog.json' with { type: 'json' };

function request(overrides = {}) {
  return {
    method: 'POST',
    headers: { host: 'test.edifynuva.com', origin: 'https://test.edifynuva.com' },
    socket: { remoteAddress: `test-${Math.random()}` },
    body: { messages: [{ role: 'user', content: 'Which program is right for me?' }] },
    ...overrides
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

test('builds a non-stored Responses API request with strict structured output', () => {
  const payload = buildOpenAIRequest(
    [{ role: 'user', content: 'Tell me about ServiceNow.' }],
    { path: '/', title: 'Edify Nuva', heading: 'Learn AI' }
  );
  assert.equal(payload.store, false);
  assert.equal(payload.text.format.type, 'json_schema');
  assert.equal(payload.text.format.strict, true);
  assert.match(payload.input[0].content, /Never state or estimate a program duration/);
});

test('rejects cross-origin requests', async () => {
  const res = response();
  await handler(request({ headers: { host: 'test.edifynuva.com', origin: 'https://example.com' } }), res);
  assert.equal(res.statusCode, 403);
});

test('a standard curriculum question returns published course facts without a model citation failure',async()=>{
  const previousKey=process.env.OPENAI_API_KEY,previousFetch=globalThis.fetch;
  process.env.OPENAI_API_KEY='test-key-not-sent';
  globalThis.fetch=async()=>{throw new Error('An outline should not call an upstream model');};
  try{
    const res=response();
    await handler(request({body:{messages:[{role:'user',content:'Synthetic website QA: What will I learn in the ServiceNow Forward Deployed AI Engineer program? Please answer briefly using approved course information.'}]}}),res);
    assert.equal(res.statusCode,200);
    assert.equal(res.body.knowledgeSource,'published_course_page');
    assert.equal(res.body.link,'/programs/servicenow-forward-deployed-ai-engineer-course#curriculum');
    assert.match(res.body.answer,/ServiceNow AI Platform & the 2026 Stack/);
    assert.doesNotMatch(res.body.answer,/could not verify/);
  }finally{globalThis.fetch=previousFetch;if(previousKey)process.env.OPENAI_API_KEY=previousKey;else delete process.env.OPENAI_API_KEY;}
});

test('is callable from production', async () => {
  const previous = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  const res = response();
  await handler(request({
    headers: { host: 'www.edifynuva.com', origin: 'https://www.edifynuva.com' }
  }), res);
  // Production clears the host gate and reaches the server-side configuration
  // check, rather than the 404 returned while the agent was Test-only.
  assert.notEqual(res.statusCode, 404);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, 'agent_not_configured');
  if (previous) process.env.OPENAI_API_KEY = previous;
});

test('is not callable from an unapproved host', async () => {
  const res = response();
  await handler(request({
    headers: { host: 'staging.edifynuva.com', origin: 'https://staging.edifynuva.com' }
  }), res);
  assert.equal(res.statusCode, 404);
});

test('requires server-side API configuration', async () => {
  const previous = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  const res = response();
  await handler(request(), res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, 'agent_not_configured');
  if (previous) process.env.OPENAI_API_KEY = previous;
});

test('rejects an empty conversation', async () => {
  const previous = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = 'test-key-not-sent';
  const res = response();
  await handler(request({ body: { messages: [] } }), res);
  assert.equal(res.statusCode, 400);
  if (previous) process.env.OPENAI_API_KEY = previous;
  else delete process.env.OPENAI_API_KEY;
});

test('returns a validated advisor reply without exposing the server key', async () => {
  const previousKey = process.env.OPENAI_API_KEY;
  const previousFetch = globalThis.fetch;
  process.env.OPENAI_API_KEY = 'test-key-not-sent';
  let upstreamRequest;
  globalThis.fetch = async (url, options) => {
    upstreamRequest = { url, options };
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          output_text: JSON.stringify({
            answer: 'Power BI may suit your analytics goal.',
            action: 'program_link',
            link: '/programs/power-bi-course',
            quick_replies: ['Compare with Data Analyst']
          })
        };
      }
    };
  };

  try {
    const res = response();
    await handler(request(), res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.link, '/programs/power-bi-course');
    assert.equal(JSON.stringify(res.body).includes('test-key-not-sent'), false);
    assert.equal(upstreamRequest.url, 'https://api.openai.com/v1/responses');
    assert.equal(upstreamRequest.options.headers.Authorization, 'Bearer test-key-not-sent');
    assert.equal(JSON.parse(upstreamRequest.options.body).store, false);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey) process.env.OPENAI_API_KEY = previousKey;
    else delete process.env.OPENAI_API_KEY;
  }
});

test('advisor instructions use the active catalog and exclude withdrawn program recommendations', () => {
  const prompt = buildOpenAIRequest([{ role: 'user', content: 'Show programs' }], {}).input[0].content;
  const active = catalog.programs.filter((program) => program.status === 'active');
  assert.ok(prompt.includes(`${active.length} approved programs`));
  for (const program of active) assert.ok(prompt.includes(program.name + ': ' + program.route));
  for (const program of catalog.programs.filter((program) => program.status !== 'active')) assert.ok(!prompt.includes(program.route));
});
