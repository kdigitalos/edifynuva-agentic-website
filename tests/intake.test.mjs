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

test('maps an advisor handoff without consent fields to the CRM lead and web chat contract', async () => {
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
    assert.equal(payload.metadata.consent, false);
    assert.equal(payload.metadata.contactRequested, false);
    assert.equal(payload.metadata.marketingConsent, false);
    assert.deepEqual(payload.consentChannels, []);
    assert.equal('communicationPreferences' in payload, false);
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
    const advisor=response();await handler(request({...body,formType:'ai_advisor',consent:undefined}),advisor);assert.equal(advisor.statusCode,200);
    assert.equal(payload.metadata.consent,false);assert.equal(payload.metadata.contactRequested,false);
    assert.equal(payload.metadata.marketingConsent,false);assert.deepEqual(payload.consentChannels,[]);
    assert.equal('communicationPreferences' in payload,false);
    process.env.CRM_API_BASE='https://crm.example.com/api';
    const wrongTarget=response();await handler(request(body),wrongTarget);assert.equal(wrongTarget.statusCode,503);
  } finally {
    for(const [k,v] of Object.entries({CRM_INTAKE_KEY:previous.key,WEBSITE_DEV_ENV:previous.dev,CRM_API_BASE:previous.base})) {if(v===undefined) delete process.env[k];else process.env[k]=v;}
    globalThis.fetch=previous.fetch;
  }
});

test('website email proxy accepts email-only enquiries and forwards a fixed delivery contract without opt-ins',async()=>{
 const oldKey=process.env.CRM_INTAKE_KEY,oldFetch=globalThis.fetch;process.env.CRM_INTAKE_KEY='synthetic';let saved,calls=0;
 globalThis.fetch=async(_url,options)=>{calls++;saved=JSON.parse(options.body);return {ok:true,json:async()=>({ok:true,number:'LEAD-321',emailDelivery:{status:'accepted',secret:'never-forward'}})};};
 try{
  const value={formType:'website_email',submissionId:'a61f0000-0000-4000-8000-000000000003',name:'Synthetic Email',email:'fixture@example.test',subject:'Program question',message:'Synthetic question only.'};
  const res=response();await handler(request(value),res);assert.equal(res.statusCode,200);assert.deepEqual(res.body.emailDelivery,{status:'accepted'});assert.equal(saved.leadType,'website_email');assert.deepEqual(saved.metadata.websiteEmail,{subject:value.subject,message:value.message});assert.deepEqual(saved.consentChannels,[]);assert.equal(saved.metadata.contactRequested,false);assert.equal(saved.phone,'');assert.equal('to' in saved,false);
  for(const extra of [{to:'other@example.test'},{cc:['other@example.test']},{subject:'Subject\r\nBcc: other@example.test'},{message:'a'.repeat(2001)},{email:''}]){const denied=response();await handler(request({...value,...extra}),denied);assert.equal(denied.statusCode,400);}
  assert.equal(calls,1);
 }finally{globalThis.fetch=oldFetch;if(oldKey===undefined)delete process.env.CRM_INTAKE_KEY;else process.env.CRM_INTAKE_KEY=oldKey;}
});

test('visit details reach the CRM cleaned, and anything unexpected is dropped', async () => {
  const previous={key:process.env.CRM_INTAKE_KEY,fetch:globalThis.fetch};process.env.CRM_INTAKE_KEY='synthetic';let payload;
  globalThis.fetch=async(_url,options)=>{payload=JSON.parse(options.body);return {ok:true,status:200,json:async()=>({ok:true,number:'LEAD-126'})};};
  try{
    const body={name:'Synthetic',phone:'+91 9876543210',phoneCountryCode:'+91',pageUrl:'https://www.edifynuva.com/contact',consent:true};
    const send=async visit=>{const r=response();await handler(request({...body,visit}),r);assert.equal(r.statusCode,200);return payload.metadata;};
    const good=await send({firstPage:'/programs/workday-payroll-course',referrer:'www.google.com/search?q=private',pages:['/','/contact','javascript:alert(1)',5],utm_source:'google',gclid:'abc',extra:'x'});
    assert.deepEqual(good.visit,{firstPage:'/programs/workday-payroll-course',referrer:'www.google.com/search',pages:['/','/contact'],utm_source:'google',gclid:'abc'});assert.equal(good.utm_source,'google');
    for(const bad of [undefined,null,'text',[],{},{firstPage:'<script>'}])assert.equal('visit' in await send(bad),false);
    assert.ok(JSON.stringify((await send({firstPage:'/'+'a'.repeat(9000),pages:Array(500).fill('/'+'b'.repeat(900)),referrer:'c'.repeat(9000)})).visit||{}).length<3000);
  }finally{globalThis.fetch=previous.fetch;if(previous.key)process.env.CRM_INTAKE_KEY=previous.key;else delete process.env.CRM_INTAKE_KEY;}
});

test('an enquiry sent while the CRM restarts is tried again with the same reference, and only when that is safe', async () => {
  const previousKey = process.env.CRM_INTAKE_KEY, previousFetch = globalThis.fetch, previousTimer = globalThis.setTimeout;
  process.env.CRM_INTAKE_KEY = 'test-crm-key-not-sent';
  const waits = []; globalThis.setTimeout = (run, ms) => { waits.push(ms); queueMicrotask(run); return 0; };
  const answer = (status, body = {}) => ({ ok: status < 400, status, json: async () => body }), saved = answer(200, { ok: true, number: 'LEAD-77' });
  const send = async (replies, over = {}) => {
    const sent = []; globalThis.fetch = async (_url, options) => { sent.push(options.body); const next = replies[Math.min(sent.length, replies.length) - 1]; if (next instanceof Error) throw next; return next; };
    const res = response(); await handler(request({ formType: 'general', name: 'Test Person', phone: '+91 9876543210', phoneCountryCode: '+91', submissionId: '11111111-2222-4333-8444-555555555555', consent: true, ...over }), res);
    return { sent, res };
  };
  try {
    const back = await send([answer(502), new TypeError('connect refused'), saved]);
    assert.equal(back.res.statusCode, 200); assert.equal(back.res.body.number, 'LEAD-77'); assert.equal(back.sent.length, 3); assert.equal(new Set(back.sent).size, 1, 'exactly the same enquiry each time'); assert.deepEqual(waits, [1500, 4000]);
    const down = await send([answer(503)]); assert.equal(down.res.statusCode, 502); assert.equal(down.sent.length, 4, 'then the page is told');
    assert.equal((await send([answer(400)])).sent.length, 1, 'a refusal is final'); assert.equal((await send([answer(409)])).res.statusCode, 409);
    assert.equal((await send([answer(502)], { submissionId: undefined })).sent.length, 1, 'without a reference it could be saved twice');
    const mail = await send([answer(502)], { formType: 'website_email', email: 'test@example.test', subject: 'Hello', message: 'A question', phone: undefined, phoneCountryCode: undefined, consent: undefined });
    assert.equal(mail.sent.length, 1, 'an email is never sent twice');
  } finally { globalThis.fetch = previousFetch; globalThis.setTimeout = previousTimer; if (previousKey === undefined) delete process.env.CRM_INTAKE_KEY; else process.env.CRM_INTAKE_KEY = previousKey; }
});
