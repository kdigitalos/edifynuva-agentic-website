import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {JSDOM} from 'jsdom';
const governance=readFileSync(new URL('../js/site-governance.js',import.meta.url),'utf8');
const advisor=readFileSync(new URL('../js/de-sales-agent.js',import.meta.url),'utf8');
async function boot(mobile,dev=false){
 const dom=new JSDOM('<!doctype html><html><head></head><body><main><button id="outside">Outside</button></main><a class="btn_caller" href="tel:+919963471616"><span>Call Us</span></a></body></html>',{url:dev?'https://edifynuva-admissions-website-dev.vercel.app/':'https://www.edifynuva.com/',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;
 w.matchMedia=()=>({matches:mobile,addEventListener(){}});
 w.fetch=async url=>({ok:true,json:async()=>url==='/data/program-catalog.json'?JSON.parse(readFileSync(new URL('../data/program-catalog.json',import.meta.url))):{enquiries:true,aiAdvisor:true,humanChat:true}});
 w.eval(governance);
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
 w.eval(advisor);
 await new Promise(resolve=>setImmediate(resolve));
 await new Promise(resolve=>setImmediate(resolve));
 return dom;
}
for(const mobile of [false,true])test(`${mobile?'mobile':'desktop'} Call opens the country chooser without dialling; close and Escape restore focus`,async()=>{
 const dom=await boot(mobile);try{
  const w=dom.window,doc=w.document;
  const legacy=doc.querySelector('.btn_caller');
  let legacyDialled=false;legacy.addEventListener('click',()=>{legacyDialled=true;});
  const triggers=mobile?[legacy]:[legacy,doc.querySelector('.de-agent-contact-call')];
  for(const trigger of triggers){
   assert.ok(trigger);
   const click=new w.MouseEvent('click',{bubbles:true,cancelable:true});trigger.dispatchEvent(click);
   const panel=doc.querySelector('#de-call-options');
   assert.equal(click.defaultPrevented,true);assert.equal(legacyDialled,false);
   assert.equal(panel.getAttribute('aria-hidden'),'false');assert.ok(panel.classList.contains('active'));
   assert.equal(trigger.getAttribute('aria-expanded'),'true');
   assert.deepEqual([...panel.querySelectorAll('a')].map(a=>a.getAttribute('href')),['tel:+919963471616','tel:+12563887766']);
   assert.equal(doc.activeElement,panel.querySelector('button'));
   panel.querySelector('button').click();
   assert.equal(panel.getAttribute('aria-hidden'),'true');assert.equal(doc.activeElement,trigger);
   trigger.dispatchEvent(new w.KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));
   assert.equal(panel.getAttribute('aria-hidden'),'false');
   panel.querySelector('button').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
   assert.equal(panel.getAttribute('aria-hidden'),'true');assert.equal(doc.activeElement,trigger);
   trigger.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));doc.querySelector('#outside').click();
   assert.equal(panel.getAttribute('aria-hidden'),'true');
   assert.equal(doc.querySelectorAll('#de-call-options').length,1);
  }
  assert.equal(w.location.href,'https://www.edifynuva.com/');
 }finally{dom.window.close();}
});
test('Dev Call launcher opens without an external-contact notice while number links remain blocked',async()=>{
 const dom=await boot(false,true);try{
  const w=dom.window,doc=w.document,alerts=[];w.alert=message=>alerts.push(message);
  doc.querySelector('.btn_caller').click();
  assert.equal(doc.querySelector('#de-call-options').getAttribute('aria-hidden'),'false');
  assert.deepEqual(alerts,[]);
  const numberClick=new w.MouseEvent('click',{bubbles:true,cancelable:true});
  doc.querySelector('#de-call-options .popupNumber').dispatchEvent(numberClick);
  assert.equal(numberClick.defaultPrevented,true);
  assert.equal(alerts.length,1);
  assert.match(alerts[0],/External contact and payments are disabled in Dev/);
 }finally{dom.window.close();}
});
