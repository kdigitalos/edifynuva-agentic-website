import assert from 'node:assert/strict';
import test, { beforeEach, afterEach } from 'node:test';
import handler from '../api/intake.js';
let previousApiBase;
beforeEach(() => {
  previousApiBase = process.env.CRM_API_BASE;
  process.env.CRM_API_BASE = 'http://127.0.0.1:4100/api';
});
afterEach(() => {
  if (previousApiBase !== undefined) process.env.CRM_API_BASE = previousApiBase;
  else delete process.env.CRM_API_BASE;
});


function request(body) {
  return {
    method: 'POST',
    headers: { host: 'test.edifynuva.com', origin: 'https://test.edifynuva.com' },
    socket: { remoteAddress: `intake-test-${Math.random()}` },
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

test('maps a consented AI advisor handoff to the CRM lead contract', async () => {
  const previousKey = process.env.CRM_INTAKE_KEY;
  const previousFetch = globalThis.fetch;
  process.env.CRM_INTAKE_KEY = 'test-crm-key-not-sent';
  let crmRequest;
  globalThis.fetch = async (url, options) => {
    crmRequest = { url, options };
    return {
      ok: true,
      status: 200,
      async json() {
        return { ok: true, number: 'LEAD-123', webChat: { token: 'B'.repeat(43), expiresAt: '2026-08-20T00:00:00.000Z' } };
      }
    };
  };

  try {
    const res = response();
    await handler(request({
      name: 'Test Learner',
      phone: '+91 9876543210',
      phoneCountryCode: '+91',
      sourceLabel: 'Test AI Sales Agent · /',
      pageUrl: 'https://test.edifynuva.com/?utm_source=google',
      formType: 'ai_advisor',
      submissionId:'a61f0000-0000-4000-8000-000000000001',
      consent: true,
      programInterest: '/programs/power-bi-course',
      advisorQuestion: 'Which analytics program suits me?',
      advisorRecommendation: 'Power BI + AI may fit your reporting goals.',
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: 'ai-programs'
    }), res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.webChat.token, 'B'.repeat(43));
    const payload = JSON.parse(crmRequest.options.body);
    assert.equal(payload.leadType, 'ai_advisor');
    assert.equal(payload.submissionId,'a61f0000-0000-4000-8000-000000000001');
    assert.equal(payload.metadata.programInterest, '/programs/power-bi-course');
    assert.match(payload.notes, /Latest learner question/);
    assert.equal(payload.metadata.consent, true);
    assert.equal(crmRequest.options.headers['X-Intake-Key'], 'test-crm-key-not-sent');
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey) process.env.CRM_INTAKE_KEY = previousKey;
    else delete process.env.CRM_INTAKE_KEY;
  }
});

test('tags every CRM lead label with the Edify Nuva brand exactly once', async () => {
  const previousKey = process.env.CRM_INTAKE_KEY;
  const previousFetch = globalThis.fetch;
  process.env.CRM_INTAKE_KEY = 'test-crm-key-not-sent';
  const labels = [];
  globalThis.fetch = async (url, options) => {
    labels.push(JSON.parse(options.body).sourceLabel);
    return { ok: true, status: 200, async json() { return { ok: true, number: 'LEAD-124' }; } };
  };

  try {
    for (const sourceLabel of [undefined, 'Resources · AI', 'Edify Nuva AI Agent · /programs']) {
      const res = response();
      await handler(request({
        name: 'Test Learner',
        phone: '+91 9876543210',
        phoneCountryCode: '+91',
        sourceLabel,
        pageUrl: 'https://test.edifynuva.com/contact?utm_source=google'
      }), res);
      assert.equal(res.statusCode, 200);
    }
    assert.deepEqual(labels, [
      'Edify Nuva · Website form',
      'Edify Nuva · Resources · AI',
      'Edify Nuva AI Agent · /programs'
    ]);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey) process.env.CRM_INTAKE_KEY = previousKey;
    else delete process.env.CRM_INTAKE_KEY;
  }
});

test('rejects an AI advisor handoff without explicit consent', async () => {
  const previousKey = process.env.CRM_INTAKE_KEY;
  process.env.CRM_INTAKE_KEY = 'test-crm-key-not-sent';
  try {
    const res = response();
    await handler(request({
      name: 'Test Learner',
      phone: '+91 9876543210',
      phoneCountryCode: '+91',
      formType: 'ai_advisor',
      consent: false
    }), res);
    assert.equal(res.statusCode, 400);
  } finally {
    if (previousKey) process.env.CRM_INTAKE_KEY = previousKey;
    else delete process.env.CRM_INTAKE_KEY;
  }
});

test('withdrawn franchise applications are rejected without calling the CRM', async () => {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('Withdrawn application reached CRM'); };
  try {
    const res = response();
    await handler(request({ formType: 'franchise' }), res);
    assert.equal(res.statusCode, 410);
  } finally { globalThis.fetch = previousFetch; }
});

test('never confirms an enquiry when the CRM has not returned a saved lead reference', async () => {
  const previousFetch = globalThis.fetch;
  const previousKey = process.env.CRM_INTAKE_KEY;
  process.env.CRM_INTAKE_KEY = 'local-test';
  try {
    for (const result of [{ok:true}, {ok:true,number:''}, {ok:true,number:'fake'}, {ok:false,number:'LEAD-123'}]) {
      globalThis.fetch = async () => ({ok:true,status:200,json:async()=>result});
      const res = response();
      await handler(request({name:'Synthetic Learner',phone:'+91 0000000000',phoneCountryCode:'+91'}),res);
      assert.equal(res.statusCode,502); assert.equal(res.body.ok,false);
    }
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey) process.env.CRM_INTAKE_KEY = previousKey; else delete process.env.CRM_INTAKE_KEY;
  }
});

test('invalid retry identifiers are rejected before contacting the CRM', async () => {
  const previousKey=process.env.CRM_INTAKE_KEY;
  const previousFetch=globalThis.fetch;
  process.env.CRM_INTAKE_KEY='test-local-key';
  globalThis.fetch=async()=>{throw new Error('Invalid submission contacted CRM');};
  try {
    const res=response();
    await handler(request({submissionId:'bad-reference',name:'Sample Learner',phone:'+91 0000000000',phoneCountryCode:'+91'}),res);
    assert.equal(res.statusCode,400);
  } finally {
    globalThis.fetch=previousFetch;
    if(previousKey) process.env.CRM_INTAKE_KEY=previousKey; else delete process.env.CRM_INTAKE_KEY;
  }
});

test('dedicated Dev intake forwards approved program, email and attribution without marketing consent', async () => {
  const previous={key:process.env.CRM_INTAKE_KEY,dev:process.env.WEBSITE_DEV_ENV,base:process.env.CRM_API_BASE,fetch:globalThis.fetch};
  process.env.CRM_INTAKE_KEY='synthetic-dev-key';process.env.WEBSITE_DEV_ENV='1';
  process.env.CRM_API_BASE='https://edifynuva-admissions-crm-dev.vercel.app/api';
  let payload;
  globalThis.fetch=async(url,options)=>{assert.equal(url,process.env.CRM_API_BASE+'/leads/intake');payload=JSON.parse(options.body);return {ok:true,status:200,json:async()=>({ok:true,number:'LEAD-125'})};};
  try {
    const body={name:'Synthetic Dev enquiry',phone:'+91 0000000000',phoneCountryCode:'+91',email:'Synthetic@example.test',programName:'ServiceNow AI Platform Admin (ITSM)',consent:true,pageUrl:'https://edifynuva-admissions-website-dev.vercel.app/?utm_source=synthetic'};
    const r=response();await handler(request(body),r);assert.equal(r.statusCode,200);
    assert.equal(payload.email,'synthetic@example.test');assert.equal(payload.programName,body.programName);
    assert.equal(payload.metadata.utm_source,'synthetic');assert.equal(payload.metadata.contactRequested,true);
    assert.equal(payload.metadata.marketingConsent,false);assert.deepEqual(payload.consentChannels,[]);
    const deferred=response();await handler(request({...body,formType:'general',consent:undefined}),deferred);assert.equal(deferred.statusCode,200);
    assert.equal(payload.metadata.contactRequested,false);assert.equal(payload.metadata.marketingConsent,false);
    assert.deepEqual(payload.consentChannels,[]);assert.equal('communicationPreferences' in payload,false);
    const denied=response();await handler(request({...body,formType:'ai_advisor',consent:false}),denied);assert.equal(denied.statusCode,400);
    process.env.CRM_API_BASE='https://crm.example.com/api';
    const wrongTarget=response();await handler(request(body),wrongTarget);assert.equal(wrongTarget.statusCode,503);
  } finally {
    for(const [k,v] of Object.entries({CRM_INTAKE_KEY:previous.key,WEBSITE_DEV_ENV:previous.dev,CRM_API_BASE:previous.base})) {if(v===undefined) delete process.env[k];else process.env[k]=v;}
    globalThis.fetch=previous.fetch;
  }
});
