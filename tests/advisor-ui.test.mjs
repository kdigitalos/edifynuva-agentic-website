import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

async function boot(file, { stored = {}, availability = { enquiries: true, aiAdvisor: true, humanChat: true }, chatFetch, setup, url = 'https://www.edifynuva.com/' } = {}) {
  const dom = new JSDOM('<!doctype html><body><header><a id="site-nav" href="/programs">Programs</a></header><main><button id="trigger">Book a demo</button></main></body>', {
    url, runScripts: 'outside-only', pretendToBeVisual: true
  });
  const win = dom.window;
  win.fetch = async (url) => {
    if(url === '/api/web-chat' && chatFetch) return chatFetch();
    if(url === '/data/program-catalog.json') return {ok:true,json:async()=>JSON.parse(readFileSync(new URL('../data/program-catalog.json',import.meta.url)))};
    assert.equal(url, '/api/availability', 'UI setup must not contact CRM or AI');
    return { ok: true, json: async () => availability };
  };
  Object.entries(stored).forEach(([key, value]) => win.localStorage.setItem(key, value));
  if(setup)setup(win);
  win.eval(readFileSync(new URL(`../js/${file}`, import.meta.url), 'utf8'));
  await new Promise((resolve) => win.addEventListener('load', resolve, { once: true }));
  await new Promise((resolve) => setImmediate(resolve));
  return dom;
}

test('enquiry dialog moves and traps focus, makes background inert, and restores the trigger', async () => {
  const dom = await boot('de-intake-form.js');
  try {
    const { document, KeyboardEvent } = dom.window;
    const trigger = document.getElementById('trigger');
    trigger.focus();
    dom.window.deIntake.open();
    const overlay = document.querySelector('[role="dialog"]');
    assert.equal(overlay.getAttribute('aria-modal'), 'true');
    assert.equal(document.activeElement.name, 'name');
    assert.equal(document.querySelector('main').inert, true);
    const first = overlay.querySelector('button');
    const last = overlay.querySelector('button[type="submit"]');
    last.focus();
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    assert.equal(document.activeElement, first);
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    assert.equal(document.activeElement, last);
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(document.activeElement, trigger);
    assert.equal(document.body.style.overflow, '');
    assert.notEqual(document.querySelector('main').inert, true);
  } finally { dom.window.close(); }
});

test('first click expands in place and blurs content while keeping navigation available',async()=>{
 const dom=await boot('de-sales-agent.js');try{const win=dom.window,doc=win.document,input=doc.querySelector('.de-agent-input');
  assert.equal(doc.querySelector('.de-agent-panel').hidden,true);input.focus();assert.equal(doc.querySelector('.de-agent-starters').hidden,false);assert.equal(doc.querySelector('.de-agent-panel').hidden,true);assert.equal(doc.querySelector('.de-agent-root').hasAttribute('aria-modal'),false);assert.equal(doc.querySelector('main').classList.contains('de-agent-page-blur'),true);assert.equal(doc.querySelector('main').inert,true);assert.notEqual(doc.querySelector('header').inert,true);
  input.focus();input.value='Unsent question';input.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(doc.querySelector('.de-agent-starters').hidden,true);assert.equal(doc.querySelector('.de-agent-panel').hidden,true);assert.equal(input.value,'Unsent question');assert.equal(doc.activeElement,input);assert.equal(doc.querySelector('main').classList.contains('de-agent-page-blur'),false);assert.notEqual(doc.querySelector('main').inert,true);assert.equal(doc.body.style.overflow,'');
 }finally{dom.window.close();}
});
test('switching to mobile closes the desktop advisor and restores the page without losing the draft',async()=>{
 const query={matches:false};let change;
 const dom=await boot('de-sales-agent.js',{setup:win=>{win.matchMedia=()=>({...query,get matches(){return query.matches;},addEventListener(_event,listener){change=listener;}});}});
 try{
  const doc=dom.window.document,root=doc.querySelector('.de-agent-root'),input=doc.querySelector('.de-agent-input');
  input.focus();input.value='Unsent desktop question';assert.equal(doc.querySelector('main').inert,true);
  query.matches=true;change();
  assert.equal(root.inert,true);assert.equal(root.classList.contains('is-open'),false);assert.notEqual(doc.querySelector('main').inert,true);assert.equal(doc.querySelector('main').classList.contains('de-agent-page-blur'),false);assert.equal(input.value,'Unsent desktop question');
  doc.querySelector('.de-agent-launcher').click();assert.equal(root.classList.contains('is-open'),false);
  query.matches=false;change();assert.equal(root.inert,false);input.focus();assert.equal(root.classList.contains('is-open'),true);assert.equal(input.value,'Unsent desktop question');
 }finally{dom.window.close();}
});
test('starter handoff omits channel and consent controls and submits nothing',async()=>{
 const dom=await boot('de-sales-agent.js');try{const doc=dom.window.document;doc.querySelector('.de-agent-launcher').click();doc.querySelectorAll('.de-agent-starter')[2].click();
  assert.equal(doc.querySelector('.de-agent-panel').hidden,false);for (const name of ['responseChannel', 'marketingEmail', 'marketingWhatsApp', 'consent']) assert.equal(doc.querySelector('[name='+name+']'), null);
 }finally{dom.window.close();}
});
test('expanded in-page conversation closes and reopens without losing saved messages',async()=>{
 const dom=await boot('de-sales-agent.js',{stored:{de_sales_agent_expires_at:String(Date.now()+60000),de_sales_agent_messages:JSON.stringify([{role:'user',content:'Synthetic saved conversation'}])}});
 try{const doc=dom.window.document;doc.querySelector('.de-agent-input').focus();assert.match(doc.querySelector('.de-agent-messages').textContent,/Synthetic saved conversation/);assert.equal(doc.querySelector('.de-agent-panel').hidden,false);assert.equal(doc.querySelector('.de-agent-sidebar'),null);
  doc.querySelector('.de-agent-dismiss').click();assert.equal(doc.querySelector('.de-agent-panel').hidden,true);assert.equal(doc.querySelector('.de-agent-input').placeholder,'Continue conversation…');doc.querySelector('.de-agent-send').click();assert.match(doc.querySelector('.de-agent-messages').textContent,/Synthetic saved conversation/);assert.equal(doc.querySelector('.de-agent-panel').hidden,false);
 }finally{dom.window.close();}
});
test('a reply arriving after minimising stays saved without reopening the workspace',async()=>{
 const dom=await boot('de-sales-agent.js');try{const win=dom.window,doc=win.document;let resolve;
  win.fetch=()=>new Promise(r=>{resolve=r;});const input=doc.querySelector('.de-agent-input');input.focus();input.value='Synthetic delayed answer';input.dispatchEvent(new win.Event('input'));doc.querySelector('.de-agent-send').click();doc.querySelector('.de-agent-dismiss').click();
  resolve({ok:true,json:async()=>({ok:true,answer:'Saved synthetic answer',action:'advisor_form',quickReplies:[]})});await new Promise(r=>setImmediate(r));
  assert.equal(doc.querySelector('.de-agent-root').classList.contains('is-open'),false);assert.notEqual(doc.querySelector('main').inert,true);doc.querySelector('.de-agent-launcher').click();assert.match(doc.querySelector('.de-agent-messages').textContent,/Saved synthetic answer/);
 }finally{dom.window.close();}
});
test('notes are previewed safely, transmitted only on Send and remain within the existing public text contract',async()=>{
 const dom=await boot('de-sales-agent.js');try{const win=dom.window,doc=win.document;let calls=0,payload;
  win.fetch=async(url,opts)=>{assert.equal(url,'/api/sales-agent');calls++;payload=JSON.parse(opts.body);return {ok:true,json:async()=>({ok:true,answer:'Synthetic reply',quickReplies:[]})};};
  const file=doc.querySelector('.de-agent-note-file');Object.defineProperty(file,'files',{configurable:true,value:[{name:'<img>.txt',size:40,text:async()=>'<script>untrusted note</script>'}]});file.dispatchEvent(new win.Event('change'));await new Promise(r=>setImmediate(r));
  assert.equal(calls,0);assert.ok(doc.querySelector('.de-agent-note'));assert.equal(doc.querySelector('.de-agent-note img'),null);assert.equal(doc.querySelector('.de-agent-note script'),null);
  const input=doc.querySelector('.de-agent-input');input.focus();input.value='Help me choose a program';input.dispatchEvent(new win.Event('input'));doc.querySelector('.de-agent-send').click();await new Promise(r=>setImmediate(r));
  assert.equal(calls,1);assert.match(payload.messages.at(-1).content,/Visitor note/);assert.ok(payload.messages.at(-1).content.length<=2000);assert.ok(!('attachments' in payload));assert.equal(doc.querySelector('.de-agent-note'),null);
 }finally{dom.window.close();}
});
test('invalid and oversized notes are refused and clear cancels an unfinished local file read',async()=>{
 const dom=await boot('de-sales-agent.js');try{const win=dom.window,doc=win.document,file=doc.querySelector('.de-agent-note-file');
  for(const f of [{name:'resume.pdf',size:10,text:async()=>'text'},{name:'notes.txt',size:9000,text:async()=>'text'},{name:'notes.txt',size:1300,text:async()=>'a'.repeat(1201)}]){Object.defineProperty(file,'files',{configurable:true,value:[f]});file.dispatchEvent(new win.Event('change'));await new Promise(r=>setImmediate(r));assert.equal(doc.querySelector('.de-agent-note'),null);}
  let resolve;Object.defineProperty(file,'files',{configurable:true,value:[{name:'note.txt',size:10,text:()=>new Promise(r=>{resolve=r;})}]});file.dispatchEvent(new win.Event('change'));doc.querySelector('.de-agent-clear').click();resolve('Old private note');await new Promise(r=>setImmediate(r));assert.equal(doc.querySelector('.de-agent-note'),null);
 }finally{dom.window.close();}
});
test('voice starts only after its disclosure and text review never submits automatically',async()=>{
 let speech,starts=0,aborts=0;const dom=await boot('de-sales-agent.js',{setup:win=>{win.SpeechRecognition=class{constructor(){speech=this;}start(){starts++;}abort(){aborts++;}};}});
 try{const doc=dom.window.document;doc.querySelector('.de-agent-voice').click();assert.equal(starts,0);assert.match(doc.querySelector('.de-agent-voice-options').textContent,/may process audio online/);doc.querySelector('.de-agent-voice-start').click();assert.equal(starts,1);
  speech.onresult({results:[[{transcript:'Compare AI programs'}]]});assert.equal(doc.querySelector('.de-agent-input').value,'Compare AI programs');assert.equal(doc.querySelectorAll('.is-user').length,0);
  doc.querySelector('.de-agent-launcher').click();assert.ok(aborts>0);const oldText=doc.querySelector('.de-agent-input').value;speech.onresult({results:[[{transcript:'Late private audio'}]]});assert.equal(doc.querySelector('.de-agent-input').value,oldText);
 }finally{dom.window.close();}
});
test('unsupported voice and microphone denial leave typing available',async()=>{
 const unsupported=await boot('de-sales-agent.js');try{const doc=unsupported.window.document;doc.querySelector('.de-agent-voice').click();assert.match(doc.querySelector('.de-agent-composer-notice').textContent,/not supported/);assert.equal(doc.querySelector('.de-agent-input').disabled,false);}finally{unsupported.window.close();}
 let speech;const dom=await boot('de-sales-agent.js',{setup:win=>{win.SpeechRecognition=class{constructor(){speech=this;}start(){}abort(){}};}});try{const doc=dom.window.document;doc.querySelector('.de-agent-voice').click();doc.querySelector('.de-agent-voice-start').click();speech.onerror({error:'not-allowed'});assert.match(doc.querySelector('.de-agent-composer-notice').textContent,/declined/);assert.equal(doc.querySelector('.de-agent-input').disabled,false);}finally{dom.window.close();}
});
test('IME Enter does not submit an unfinished composition',async()=>{
 const dom=await boot('de-sales-agent.js');try{const win=dom.window,input=win.document.querySelector('.de-agent-input');input.focus();input.value='Question in progress';input.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true,cancelable:true}));assert.equal(win.document.querySelectorAll('.is-user').length,0);}finally{dom.window.close();}
});

test('unconfigured enquiries expose a usable phone contact instead of a failing form', async () => {
  const dom = await boot('de-intake-form.js', { availability: { enquiries: false } });
  try {
    const doc = dom.window.document;
    dom.window.deIntake.open();
    assert.equal(doc.getElementById('de_intake_form').hidden, true);
    const notice = doc.querySelector('.de-intake-unavailable');
    assert.equal(notice.hidden, false);
    assert.equal(notice.querySelector('a').getAttribute('href'), 'tel:+919963571616');
  } finally { dom.window.close(); }
});

test('enquiry form retains its reference after failure and uses a new one when details change', async () => {
  const dom=await boot('de-intake-form.js');
  const requests=[];
  try {
    const win=dom.window;
    win.fetch=async (url,options)=>{
      assert.equal(url,'/api/intake');requests.push(JSON.parse(options.body));
      return {ok:false,json:async()=>({ok:false,error:'Simulated failed response'})};
    };
    win.deIntake.open();
    const form=win.document.getElementById('de_intake_form');
    form.elements.namedItem('name').value='Synthetic learner';
    form.elements.namedItem('phone').value='0000000000';
    const submit=async()=>{form.dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setImmediate(resolve));};
    await submit();await submit();
    assert.equal(requests.length,2);
    assert.equal(requests[0].formType,'general');
    assert.equal(requests[0].consent,true);
    assert.equal(requests[0].communicationPreferences.responseChannels[0],'whatsapp');assert.deepEqual(requests[0].communicationPreferences.marketing,{email:false,whatsapp:false});
    assert.match(requests[0].submissionId,/^[0-9a-f-]{36}$/i);
    assert.equal(requests[0].submissionId,requests[1].submissionId);
    form.elements.namedItem('name').value='Different synthetic learner';
    await submit();assert.notEqual(requests[1].submissionId,requests[2].submissionId);
    assert.equal(form.querySelector('button[type=submit]').disabled,false);
  } finally {dom.window.close();}
});

const future = String(Date.now() + 60_000);
const message = JSON.stringify([{ role: 'user', content: 'Private test conversation' }]);
test('clear chat removes restored messages and persistent state from both browser stores', async () => {
  const dom = await boot('de-sales-agent.js', { stored: { de_sales_agent_expires_at: future, de_sales_agent_messages: message } });
  try {
    const win = dom.window;
    assert.match(win.document.querySelector('.de-agent-messages').textContent, /Private test conversation/);
    win.sessionStorage.setItem('de_sales_agent_messages', message);
    win.document.querySelector('.de-agent-clear').click();
    assert.doesNotMatch(win.document.querySelector('.de-agent-messages').textContent, /Private test conversation/);
    assert.equal(win.localStorage.getItem('de_sales_agent_messages'), null);
    assert.equal(win.sessionStorage.getItem('de_sales_agent_messages'), null);
    assert.equal(win.localStorage.getItem('de_sales_agent_expires_at'), null);
  } finally { dom.window.close(); }
});

test('expired and legacy undated chat history is removed before rendering', async () => {
  for (const expiry of [String(Date.now() - 1000), '']) {
    const dom = await boot('de-sales-agent.js', { stored: { de_sales_agent_expires_at: expiry, de_sales_agent_messages: message } });
    try {
      assert.doesNotMatch(dom.window.document.querySelector('.de-agent-messages').textContent, /Private test conversation/);
      assert.equal(dom.window.localStorage.getItem('de_sales_agent_messages'), null);
    } finally { dom.window.close(); }
  }
});

test('unconfigured chat offers direct contact and disables message sending', async () => {
  const dom = await boot('de-sales-agent.js', { availability: { enquiries: false, aiAdvisor: false, humanChat: false } });
  try {
    const doc = dom.window.document;
    assert.equal(doc.querySelector('.de-agent-input').disabled, true);
    assert.ok(doc.querySelector('a[href="tel:+919963571616"]'));
    assert.equal(doc.querySelector('.de-agent-advisor-form'), null);
  } finally { dom.window.close(); }
});


test('restored human chat renders staff replies from a poll without an intake receipt', async () => {
  const dom = await boot('de-sales-agent.js', {
    stored: { de_sales_agent_expires_at: String(Date.now() + 60_000), de_sales_agent_human_token: 'A'.repeat(43) },
    chatFetch: async () => ({ ok: true, status: 200, json: async () => ({ ok: true, status: 'human', messages: [{ id: 'reply-1', direction: 'outbound', body: 'Synthetic staff reply' }] }) })
  });
  try {
    await new Promise(resolve => dom.window.setTimeout(resolve, 400));
    assert.match(dom.window.document.querySelector('.de-agent-messages').textContent, /Synthetic staff reply/);
    assert.equal(dom.window.document.querySelectorAll('.is-human-message').length, 1);
  } finally { dom.window.close(); }
});


test('AI answers render with an approved program link without an intake receipt', async () => {
  const dom = await boot('de-sales-agent.js');
  try {
    const win=dom.window;
    win.fetch=async(url)=>{
      assert.equal(url,'/api/sales-agent');
    return {ok:true,status:200,json:async()=>({ok:true,answer:'Explore **ServiceNow AI Platform Admin** (ITSM). <img src=x onerror=alert(1)>',action:'program_link',link:'/programs/servicenow-admin-course',quickReplies:[]})};
    };
    const input=win.document.querySelector('.de-agent-input');
    input.focus();input.value='Synthetic approved program question';
    input.dispatchEvent(new win.Event('input',{bubbles:true}));
    win.document.querySelector('.de-agent-send').click();
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(win.document.querySelector('.de-agent-messages').textContent,/Explore ServiceNow AI Platform Admin/);
    assert.equal(win.document.querySelector('.de-agent-messages strong').textContent,'ServiceNow AI Platform Admin');assert.equal(win.document.querySelector('.de-agent-messages img'),null);
    assert.ok(win.document.querySelector('a[href="/programs/servicenow-admin-course"]'));
    assert.equal(win.document.querySelector('.is-error'),null);
  } finally {dom.window.close();}
});

test('human message acknowledgement succeeds without an intake receipt', async () => {
  const dom=await boot('de-sales-agent.js',{stored:{de_sales_agent_expires_at:String(Date.now()+60_000),de_sales_agent_human_token:'A'.repeat(43)}});
  try {
    const win=dom.window;let sent=false;
    win.fetch=async(url,options)=>{
      assert.equal(url,'/api/web-chat');
      const body=JSON.parse(options.body);
      if(body.action==='send'){sent=true;assert.equal(body.body,'Synthetic follow-up');}
      return {ok:true,status:200,json:async()=>({ok:true,messages:[]})};
    };
    const input=win.document.querySelector('.de-agent-input');
    input.focus();input.value='Synthetic follow-up';input.dispatchEvent(new win.Event('input',{bubbles:true}));
    win.document.querySelector('.de-agent-send').click();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(sent,true);assert.equal(win.document.querySelector('.is-error'),null);
  } finally {dom.window.close();}
});

test('AI answers render brochure title version and page citations as safe visible text',async()=>{
 const dom=await boot('de-sales-agent.js');
 try{
  const win=dom.window;win.fetch=async url=>{assert.equal(url,'/api/sales-agent');return {ok:true,json:async()=>({ok:true,answer:'Synthetic approved curriculum.',action:'none',quickReplies:[],citations:[{title:'<img src=x onerror=alert(1)>',version:'2026',page:6},{title:'<img src=x onerror=alert(1)>',version:'2026',page:6}]})};};
  const input=win.document.querySelector('.de-agent-input');input.focus();input.value='Synthetic curriculum question';input.dispatchEvent(new win.Event('input',{bubbles:true}));win.document.querySelector('.de-agent-send').click();
  await new Promise(r=>setImmediate(r));const refs=win.document.querySelector('[aria-label="Approved public brochure sources"]');assert.ok(refs);assert.match(refs.textContent,/2026 · page 6/);assert.equal(refs.querySelector('img'),null);assert.equal(refs.querySelectorAll('p').length,1);
 }finally{dom.window.close();}
});

test('course guidance carries approved page interest into an explicit request while analytics exclude learner details', async () => {
  const events = [], requests = [];
  const dom = await boot('de-sales-agent.js', {
    url: 'https://www.edifynuva.com/programs/datascience-ai-course?utm_source=synthetic',
    setup: win => { win.deTrack = (event, params) => events.push({ event, params }); }
  });
  try {
    const win = dom.window, doc = win.document;
    assert.equal(doc.querySelector('.de-agent-invite'), null);
    assert.equal(doc.querySelector('.de-agent-contacts').children.length, 4);
    doc.querySelector('.de-agent-launcher').click();
    assert.match(doc.querySelector('.de-agent-intro-title').textContent, /AI & Data Science/);
    win.fetch = async (url, options) => {
      assert.equal(url, '/api/intake'); requests.push(JSON.parse(options.body));
      return { ok: true, json: async () => ({ ok: true, number: 'LEAD-90001' }) };
    };
    doc.querySelectorAll('.de-agent-starter')[2].click();
    const form = doc.querySelector('.de-agent-form');
    assert.equal(requests.length, 0, 'opening guidance cannot create a lead');
    assert.equal(doc.activeElement.name, 'name');
    for (const name of ['responseChannel', 'marketingEmail', 'marketingWhatsApp', 'consent']) assert.equal(form.elements.namedItem(name), null);
    form.elements.namedItem('name').value = 'Synthetic Widget Learner';
    form.elements.namedItem('phone').value = '0000000000';
    form.elements.namedItem('email').value = 'widget-test@example.test';
    form.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(requests.length, 1);
    assert.equal(requests[0].programInterest, '/programs/datascience-ai-course');
    assert.equal(requests[0].communicationPreferences.responseChannels[0],'whatsapp');assert.deepEqual(requests[0].communicationPreferences.marketing,{email:false,whatsapp:false});
    assert.equal(requests[0].consent,true);
    assert.ok(events.some(e => e.event === 'widget_enquiry_saved'));
    assert.doesNotMatch(JSON.stringify(events), /Synthetic Widget Learner|0000000000|widget-test|utm_source|LEAD-/);
  } finally { dom.window.close(); }
});

test('video consultation opens a request and saves its purpose only after explicit submission', async () => {
  const dom = await boot('de-sales-agent.js');
  const requests = [];
  try {
    const win = dom.window, doc = win.document;
    win.fetch = async (url, options) => {
      assert.equal(url, '/api/intake'); requests.push(JSON.parse(options.body));
      return { ok: true, json: async () => ({ ok: true, number: 'LEAD-90002' }) };
    };
    doc.querySelector('.de-agent-contact-video').click();
    const form = doc.querySelector('.de-agent-form');
    assert.equal(requests.length, 0);
    assert.match(form.querySelector('.de-agent-form-note').textContent, /arrange a time and share a meeting link/);
    form.elements.namedItem('name').value = 'Synthetic Video Learner';
    form.elements.namedItem('phone').value = '0000000000';
    form.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(requests.length, 1);
    assert.match(requests[0].advisorQuestion, /^Video consultation requested\./);
    assert.equal(requests[0].communicationPreferences.responseChannels[0],'whatsapp');assert.deepEqual(requests[0].communicationPreferences.marketing,{email:false,whatsapp:false});
    assert.equal(requests[0].consent,true);
    assert.match(doc.querySelector('.de-agent-messages').textContent, /video consultation request is saved/);
  } finally { dom.window.close(); }
});

test('website Email opens a fixed-recipient composer and sends only after review without a phone or consent fields',async()=>{
 const dom=await boot('de-sales-agent.js');const requests=[];
 try{
  const win=dom.window,doc=win.document;let resolve;
  win.fetch=async(url,options)=>{assert.equal(url,'/api/intake');requests.push(JSON.parse(options.body));return new Promise(r=>{resolve=r;});};
  doc.querySelector('.de-agent-contact-email').click();const form=doc.querySelector('.de-agent-email-form');
  assert.equal(requests.length,0);assert.equal(doc.querySelector('#de-email-to').value,'hello@edifynuva.com');assert.equal(doc.querySelector('#de-email-to').readOnly,true);
  for(const name of ['phone','consent','responseChannel','marketingEmail','marketingWhatsApp'])assert.equal(form.elements.namedItem(name),null);
  form.elements.namedItem('name').value='Synthetic Website Email';form.elements.namedItem('email').value='fixture@example.test';form.elements.namedItem('message').value='Synthetic enquiry only.';
  form.dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));
  form.dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(requests.length,1);
  assert.equal(requests[0].formType,'website_email');assert.equal('to' in requests[0],false);assert.equal('consent' in requests[0],false);assert.equal(form.querySelector('[type=submit]').disabled,true);
  resolve({ok:true,json:async()=>({ok:true,number:'LEAD-90003',emailDelivery:{status:'accepted'}})});await new Promise(r=>setImmediate(r));
  assert.equal(doc.querySelector('.de-agent-email-form'),null);assert.match(doc.querySelector('.de-agent-messages').textContent,/email has been sent to hello@edifynuva.com/);
 }finally{dom.window.close();}
});
test('email composer keeps an unsent draft and never reports delivery success for a saved lead alone',async()=>{
 const dom=await boot('de-sales-agent.js');try{
  const win=dom.window,doc=win.document;doc.querySelector('.de-agent-contact-email').click();const form=doc.querySelector('.de-agent-email-form');
  form.elements.namedItem('name').value='Synthetic Website Email';form.elements.namedItem('email').value='fixture@example.test';form.elements.namedItem('subject').value='My edited subject';form.elements.namedItem('message').value='My edited draft';
  doc.querySelector('.de-agent-close').click();doc.querySelector('.de-agent-contact-email').click();assert.equal(form.elements.namedItem('subject').value,'My edited subject');assert.equal(doc.querySelectorAll('.de-agent-email-form').length,1);
  win.fetch=async()=>({ok:true,json:async()=>({ok:true,number:'LEAD-90004',emailDelivery:{status:'needs_review'}})});
  form.dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setImmediate(r));
  assert.match(form.querySelector('[role=status]').textContent,/email delivery could not be confirmed/);assert.equal(form.elements.namedItem('message').value,'My edited draft');assert.equal(form.querySelector('[type=submit]').disabled,true);assert.doesNotMatch(doc.querySelector('.de-agent-messages').textContent,/email has been sent/);
 }finally{dom.window.close();}
});
