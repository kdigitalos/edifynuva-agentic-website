import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import intake from '../api/intake.js';
import {parseCommunicationPreferences} from '../lib/communication-preferences.js';
const preferences={version:1,responseChannels:['email'],marketing:{email:false,whatsapp:false}};
test('response preferences remain independent from unchecked automated updates',()=>{
 const parsed=parseCommunicationPreferences(preferences,{email:'synthetic@example.test',phone:'',contactRequested:true});
 assert.deepEqual(parsed.marketing,{email:false,whatsapp:false});
 assert.equal(parseCommunicationPreferences(undefined,{}),null);
 for(const invalid of [{...preferences,responseChannels:[]},{...preferences,marketing:{email:'yes',whatsapp:false}},{...preferences,responseChannels:['sms']},{...preferences,staffId:'forged'}])assert.throws(()=>parseCommunicationPreferences(invalid,{email:'fixture@example.test',phone:'',contactRequested:true}));
 assert.throws(()=>parseCommunicationPreferences(preferences,{email:'',phone:'',contactRequested:true}));
});
test('website proxy forwards only explicit channel opt-ins with a versioned disclosure',async()=>{
 const old={...process.env},oldFetch=globalThis.fetch;Object.assign(process.env,{CRM_API_BASE:'https://edifynuva-admissions-crm-dev.vercel.app/api',CRM_INTAKE_KEY:'synthetic-not-sent',WEBSITE_DEV_ENV:'1'});
 let saved;
 globalThis.fetch=async(_url,options)=>{saved=JSON.parse(options.body);return {ok:true,json:async()=>({ok:true,number:'LEAD-123'})};};
 try{
  const res={setHeader(){},status(s){this.statusCode=s;return this;},json(b){this.body=b;return this;}};
  await intake({method:'POST',headers:{host:'fixture.test',origin:'https://fixture.test'},socket:{remoteAddress:'prefs-test'},body:{name:'Synthetic preferences',email:'synthetic@example.test',phone:'+1 2025550139',phoneCountryCode:'+1',consent:true,communicationPreferences:{...preferences,marketing:{email:true,whatsapp:false}},consentChannels:['whatsapp']}},res);
  assert.equal(res.statusCode,200);assert.deepEqual(saved.consentChannels,['email']);assert.equal(saved.metadata.contactRequested,true);assert.match(saved.communicationPreferences.disclosureVersion,/20261008-v1/);
 }finally{globalThis.fetch=oldFetch;for(const k of Object.keys(process.env))if(!(k in old))delete process.env[k];Object.assign(process.env,old);}
});
test('both enquiry forms say how we reply and leave follow-ups optional and unticked',async()=>{
 for(const file of ['de-intake-form.js','de-sales-agent.js']){
  const dom=new JSDOM('<!doctype html><body></body>',{url:'https://edifynuva-admissions-website-dev.vercel.app/',runScripts:'outside-only',pretendToBeVisual:true});
  try{
   dom.window.fetch=async url=>({ok:true,json:async()=>url.includes('program-catalog')?{programs:[]}:{enquiries:true,aiAdvisor:true,humanChat:true}});
   dom.window.eval(readFileSync(new URL('../js/'+file,import.meta.url),'utf8'));
   await new Promise(r=>dom.window.addEventListener('load',r,{once:true}));await new Promise(r=>setImmediate(r));
   if(file.includes('intake'))dom.window.deIntake.open();
   else{const button=dom.window.document.querySelector('.de-agent-advisor');if(button)button.click();else{const quick=Array.from(dom.window.document.querySelectorAll('button')).find(b=>b.textContent.includes('human advisor'));assert.ok(quick);quick.click();}}
   const doc=dom.window.document;
   for(const name of ['responseChannel','marketingEmail','marketingWhatsApp','consent'])assert.equal(doc.querySelector('[name='+name+']'),null);
   assert.doesNotMatch(doc.body.textContent,/How should we respond|Optional program updates|I request a response/);
   const form=doc.querySelector(file.includes('intake')?'#de_intake_form':'.de-agent-form');assert.match(form.textContent,/we reply about this enquiry on WhatsApp and email/);
   const tick=form.elements.followUps;assert.deepEqual([tick.type,tick.checked,tick.required],['checkbox',false,false]);
  }finally{dom.window.close();}
 }
});
test('the enquiry form allows a reply for everyone and follow-ups only when ticked',async()=>{
 const dom=new JSDOM('<!doctype html><body></body>',{url:'https://www.edifynuva.com/',runScripts:'outside-only',pretendToBeVisual:true}),sent=[];
 try{
  dom.window.fetch=async(url,options)=>{if(options)sent.push(JSON.parse(options.body));return {ok:!options,json:async()=>url.includes('program-catalog')?{programs:[]}:{enquiries:true}};};
  dom.window.crypto.randomUUID??=()=>'3f0f6d0e-6c43-4b27-9a55-0f4f4b7c1a11';
  dom.window.eval(readFileSync(new URL('../js/de-intake-form.js',import.meta.url),'utf8'));await new Promise(r=>dom.window.addEventListener('load',r,{once:true}));await new Promise(r=>setImmediate(r));
  const form=dom.window.document.querySelector('#de_intake_form'),send=async()=>{form.dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,20));return sent.at(-1);};
  form.elements.name.value='Synthetic';form.elements.phone.value='2025550139';
  assert.deepEqual((await send()).communicationPreferences,{version:1,responseChannels:['whatsapp'],marketing:{email:false,whatsapp:false}});
  form.elements.email.value='synthetic@example.test';form.elements.followUps.checked=true;
  const both=await send();assert.deepEqual(both.communicationPreferences,{version:1,responseChannels:['whatsapp','email'],marketing:{email:true,whatsapp:true}});
  assert.ok(parseCommunicationPreferences(both.communicationPreferences,{email:both.email,phone:both.phone,contactRequested:both.consent===true}));
 }finally{dom.window.close();}
});
test('Dev WhatsApp links reconcile static and injected CTAs without opening any sender or weakening other Dev restrictions',async()=>{
 const dom=new JSDOM('<!doctype html><body><a id="old" href="https://wa.me/12563887766">Old WhatsApp</a><a id="payment" href="https://rzp.io/example">Payment</a></body>',{url:'https://edifynuva-admissions-website-dev.vercel.app/',runScripts:'outside-only'});
 const alerts=[];dom.window.alert=t=>alerts.push(t);dom.window.matchMedia=()=>({matches:false,addEventListener(){}});
 try{
  dom.window.eval(readFileSync(new URL('../js/site-governance.js',import.meta.url),'utf8'));
  const old=dom.window.document.querySelector('#old');assert.match(old.href,/wa.me\/919515175554\?text=/);assert.match(old.textContent,/Dev WhatsApp/);
  const dynamic=dom.window.document.createElement('a');dynamic.href='https://wa.me/12563887766';dynamic.textContent='Injected';dom.window.document.body.append(dynamic);await new Promise(r=>setImmediate(r));
  assert.match(dynamic.href,/wa.me\/919515175554/);assert.match(dynamic.textContent,/9515175554/);
  const blocked=new dom.window.MouseEvent('click',{bubbles:true,cancelable:true});dom.window.document.querySelector('#payment').dispatchEvent(blocked);assert.equal(blocked.defaultPrevented,true);assert.equal(alerts.length,1);
 }finally{dom.window.close();}
});

test('Contact page WhatsApp card and search descriptions agree with the Dev route',()=>{
 const html=readFileSync(new URL('../contact.html',import.meta.url),'utf8');
 assert.ok(!html.includes('WhatsApp +1 256 388 7766'));assert.ok(html.includes('<ul><li>+91 9515175554</li><li>Course questions</li>'));
});

test('both homepage sources tell the visitor about replies before sending that permission', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const file of ['../index.html', '../dev-home/lower.dc.html']) {
    const page = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.match(page, /name="followUps" type="checkbox" style/, file);
    assert.match(page, /we reply about this enquiry on WhatsApp and email/, file);
  }
});
