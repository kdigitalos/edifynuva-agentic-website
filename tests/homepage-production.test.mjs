import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
import {JSDOM} from 'jsdom';
const bridge=readFileSync(new URL('../homepage/bridge.js',import.meta.url),'utf8');
test('Production homepage uses canonical metadata and includes the reviewed assets and campus schema',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const doc=new JSDOM(html).window.document;
 assert.equal(doc.querySelector('link[rel="canonical"]').href,'https://www.edifynuva.com/');
 assert.equal(doc.querySelector('meta[name="robots"]').content,'index,follow');
 assert.equal(doc.querySelectorAll('h1').length,1);
 assert.match(doc.querySelector('h1').textContent,/Forward Deployed/);
 assert.equal(html.includes('/dev-home/'),false);
 for(const node of doc.querySelectorAll('script[src],link[href^="/homepage/"]')){
  const url=node.getAttribute('src')||node.getAttribute('href');
  assert.ok(existsSync(new URL('..'+url,import.meta.url)),url);
 }
 const schemas=[...doc.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent));
 assert.ok(JSON.stringify(schemas).includes('Sunday'));
});
function fixture(host){
 const dom=new JSDOM('<!doctype html><form><input name="name" value="Synthetic Production homepage"><input name="phone" value="2025550171"><input name="email" value="homepage-production@example.test"><select name="phoneCountryCode"><option value="+1" selected>US +1</option></select></form>',{url:`https://${host}/`,runScripts:'outside-only'});
 dom.window.crypto.randomUUID=randomUUID;dom.window.AbortController=AbortController;dom.window.eval(bridge);
 return {dom,event:{currentTarget:dom.window.document.querySelector('form'),preventDefault(){}},component:{state:{},setState(s){Object.assign(this.state,s);}}};
}
test('Production brochure requests use the existing visitor intake and acknowledge saved records only',async()=>{
 for(const host of ['www.edifynuva.com','edifynuva.com','edifynuva-agentic-website-production-test-kd-igital-os.vercel.app']){
  const {dom,event,component}=fixture(host);try{
   dom.window.fetch=async(url,request)=>{
    assert.equal(url,'/api/intake');const payload=JSON.parse(request.body);
    assert.equal(payload.phone,'+1 2025550171');assert.equal(payload.sourceLabel,'Homepage brochure request');
    assert.equal(payload.programName,'Forward Deployed AI Engineer');assert.equal('consent' in payload,false);
    assert.notEqual(component.state.sent,true);return {ok:true,json:async()=>({ok:true,number:'LEAD-99902'})};
   };
   await dom.window.deHomepageSubmitBrochure(event,component);assert.equal(component.state.reference,'LEAD-99902');
  }finally{dom.window.close();}
 }
});
test('Production homepage adapter refuses Dev and unrelated hosts',async()=>{
 for(const host of ['edifynuva-admissions-website-dev.vercel.app','unrelated.example','edifynuva-agentic-website-production-test-other-team.vercel.app']){
  const {dom,event,component}=fixture(host);try{
   dom.window.fetch=()=>{throw new Error('No request should leave this host');};
   await dom.window.deHomepageSubmitBrochure(event,component);assert.match(component.state.error,/Edify Nuva website only/);
  }finally{dom.window.close();}
 }
});
test('Production course brochure requests preserve the selected course instead of defaulting to FDE',async()=>{
 const {dom,event,component}=fixture('www.edifynuva.com');
 try{
  component.state.c={brochureProgram:'ServiceNow AI Platform Admin (ITSM)'};
  dom.window.fetch=async(url,request)=>{
   const payload=JSON.parse(request.body);
   assert.equal(payload.programName,'ServiceNow AI Platform Admin (ITSM)');
   assert.equal(payload.sourceLabel,'Homepage brochure request');
   return {ok:true,json:async()=>({ok:true,number:'LEAD-99903'})};
  };
  await dom.window.deHomepageSubmitBrochure(event,component);
  assert.equal(component.state.reference,'LEAD-99903');
 }finally{dom.window.close();}
});
test('Homepage brochure requests carry permission only for the channels a visitor ticked',async()=>{
 const {dom,event,component}=fixture('www.edifynuva.com');try{
  event.currentTarget.insertAdjacentHTML('beforeend','<input name="replyWhatsApp" type="checkbox" checked><input name="replyEmail" type="checkbox">');
  let payload;dom.window.fetch=async(url,request)=>{payload=JSON.parse(request.body);return {ok:true,json:async()=>({ok:true,number:'LEAD-99903'})};};
  await dom.window.deHomepageSubmitBrochure(event,component);
  assert.equal(payload.consent,true);assert.deepEqual(payload.communicationPreferences,{version:1,responseChannels:['whatsapp'],marketing:{email:false,whatsapp:true}});
 }finally{dom.window.close();}
});
test('The homepage form offers both channels, optional and unticked',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),form=html.slice(html.indexOf('aria-label="Request FDE brochure"')).split('</form>')[0];
 for(const name of ['replyWhatsApp','replyEmail']){const tag=form.match(new RegExp('<input name="'+name+'"[^>]*>'))[0];assert.match(tag,/type="checkbox"/);assert.doesNotMatch(tag,/checked|required/);}
});
