import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
import {JSDOM} from 'jsdom';
const bridge=readFileSync(new URL('../dev-home/bridge.js',import.meta.url),'utf8');
test('Dev advisor form stays out of page layout until opened, and closes again',async()=>{
 const css=readFileSync(new URL('../dev-home/review.css',import.meta.url),'utf8');
 const intake=readFileSync(new URL('../js/de-intake-form.js',import.meta.url),'utf8');
 const dom=new JSDOM('<!doctype html><head><style>'+css+'</style></head><body></body>',{url:'https://edifynuva-admissions-website-dev.vercel.app/',runScripts:'outside-only'});
 try{
  dom.window.fetch=async()=>({ok:true,json:async()=>({programs:[]})});
  dom.window.eval(intake);dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  const overlay=dom.window.document.querySelector('#freshworks_form_overlay');
  assert.equal(dom.window.getComputedStyle(overlay).display,'none');
  dom.window.deIntake.open();
  assert.equal(dom.window.getComputedStyle(overlay).display,'flex');
  assert.equal(dom.window.getComputedStyle(overlay).position,'fixed');
  dom.window.deIntake.close();
  assert.equal(dom.window.getComputedStyle(overlay).display,'none');
 }finally{dom.window.close();}
});
function boot(host='edifynuva-admissions-website-dev.vercel.app'){
 const dom=new JSDOM('<!doctype html><form><input name="name" value="Synthetic homepage review"><input name="phone" value="2025550142"><input name="email" value="homepage-review@example.test"><select name="phoneCountryCode"><option value="+1" selected>US +1</option></select></form>',{url:`https://${host}/`,runScripts:'outside-only'});
 dom.window.crypto.randomUUID=randomUUID;dom.window.AbortController=AbortController;dom.window.eval(bridge);
 const component={state:{},setState(value){Object.assign(this.state,value);}};
 const event={currentTarget:dom.window.document.querySelector('form'),preventDefault(){}};
 return {dom,component,event};
}
test('Dev homepage acknowledges only a saved CRM request and never claims brochure delivery',async()=>{
 const {dom,component,event}=boot();try{
  let payload;dom.window.fetch=async(url,request)=>{assert.equal(url,'/api/intake');payload=JSON.parse(request.body);assert.notEqual(component.state.sent,true);return {ok:true,json:async()=>({ok:true,number:'LEAD-99901'})};};
  await dom.window.deHomepageSubmitBrochure(event,component);
  assert.equal(component.state.sent,true);assert.equal(component.state.reference,'LEAD-99901');
  assert.equal(payload.programName,'Forward Deployed AI Engineer');assert.equal(payload.phoneCountryCode,'+1');
  assert.equal(payload.phone,'+1 2025550142');
  assert.match(payload.phone,/^\+\d{1,4} [0-9 ()-]{6,15}$/);
  assert.equal(payload.consent,true);assert.deepEqual(payload.communicationPreferences,{version:1,responseChannels:['whatsapp','email'],marketing:{email:false,whatsapp:false}});assert.equal('consentChannels' in payload,false);
  assert.equal(payload.communicationPreferences.version,1);
 }finally{dom.window.close();}
});
test('failed homepage request retains an idempotency reference; changed details get a new one',async()=>{
 const {dom,component,event}=boot();try{
  const ids=[];dom.window.fetch=async(_url,request)=>{ids.push(JSON.parse(request.body).submissionId);return {ok:false,json:async()=>({ok:false})};};
  await dom.window.deHomepageSubmitBrochure(event,component);assert.notEqual(component.state.sent,true);assert.ok(component.state.error);
  await dom.window.deHomepageSubmitBrochure(event,component);assert.equal(ids[0],ids[1]);
  event.currentTarget.elements.name.value='Synthetic corrected name';await dom.window.deHomepageSubmitBrochure(event,component);assert.notEqual(ids[1],ids[2]);
 }finally{dom.window.close();}
});
test('homepage review form and build refuse the Production environment',async()=>{
 const {dom,component,event}=boot('www.edifynuva.com');try{
  dom.window.fetch=()=>{throw new Error('Production must not be called');};
  await dom.window.deHomepageSubmitBrochure(event,component);assert.match(component.state.error,/Dev review only/);
  const result=spawnSync(process.execPath,['scripts/build-homepage-dev.mjs'],{cwd:new URL('..',import.meta.url),env:{...process.env,VERCEL_PROJECT_ID:'prj_mgd3wz250b6t5T3QKLZsVfPcP4f7',ENVIRONMENT_NAME:'admissions-production'}});
  assert.notEqual(result.status,0);assert.match(result.stderr.toString(),/restricted to edifynuva-admissions-website-dev/);
 }finally{dom.window.close();}
});
test('shared course brochure intake retains the selected approved program without adding consent',async()=>{
 const {dom,component,event}=boot();try{
  component.state.c={brochureProgram:'ServiceNow AI Platform Admin (ITSM)'};
  dom.window.fetch=async(_url,request)=>{const payload=JSON.parse(request.body);assert.equal(payload.programName,component.state.c.brochureProgram);assert.equal('consent' in payload,false);return {ok:true,json:async()=>({ok:true,number:'LEAD-99903'})};};
  await dom.window.deHomepageSubmitBrochure(event,component);assert.equal(component.state.reference,'LEAD-99903');
 }finally{dom.window.close();}
});
