import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {hydrationRuntime,prepareDesign,renderDesign} from '../scripts/lib/prerender-design.mjs';
const runtime=readFileSync(new URL('../dev-home/assets/dc-runtime.js',import.meta.url),'utf8');
test('static rendering retains a closed panel, safely embeds text, and binds initial state identically',async()=>{
 const page=`<!doctype html><html><head></head><body><x-dc><h1>{{ title }}</h1><sc-if value="{{ s.open }}"><p>{{ text }}</p></sc-if></x-dc><script data-dc-script>class Component extends DCLogic { state = { open:false }; renderVals(){return {title:'Course',s:{open:false},text:'Approved <course> detail'};} }</script></body></html>`;
 const html=await renderDesign(page,prepareDesign(page),hydrationRuntime(runtime));
 const dom=new JSDOM(html);try{
  assert.equal(dom.window.document.querySelector('h1').textContent,'Course');
  const panel=dom.window.document.querySelector('[data-de-accordion-panel]');
  assert.ok(panel.hidden);assert.equal(panel.textContent,'Approved <course> detail');
  assert.ok(dom.window.document.getElementById('de-prerender-state'));
  assert.equal(dom.window.document.querySelector('course'),null);
 }finally{dom.window.close();}
});
test('runtime vendor changes fail closed rather than producing an unreviewed hydration adapter',()=>{
 assert.throws(()=>hydrationRuntime('unexpected vendor update'),/must be reviewed/);
});
