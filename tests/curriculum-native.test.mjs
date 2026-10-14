import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
test('native curriculum preserves nested disclosure state while expanding and collapsing sections',()=>{
 const dom=new JSDOM('<section id="curriculum"><button data-de-disclosure="all">Expand all</button><div><button data-de-disclosure="section" aria-expanded="false" aria-controls="s"><span>Section</span><span><span>+</span></span></button><div id="s" hidden><button data-de-disclosure="module" aria-expanded="false" aria-controls="m"><span>Module</span><span>+</span></button><div id="m" hidden>Approved topics</div></div></div></section>',{runScripts:'outside-only'});
 try{
  dom.window.eval(readFileSync(new URL('../dev-home/curriculum.js',import.meta.url),'utf8'));
  const d=dom.window.document,all=d.querySelector('[data-de-disclosure=all]'),section=d.querySelector('[data-de-disclosure=section]'),module=d.querySelector('[data-de-disclosure=module]');
  all.click();assert.equal(d.getElementById('s').hidden,false);assert.equal(section.getAttribute('aria-expanded'),'true');
  module.click();assert.equal(d.getElementById('m').hidden,false);
  all.click();assert.equal(d.getElementById('s').hidden,true);assert.equal(d.getElementById('m').hidden,false);
  section.click();assert.equal(d.getElementById('s').hidden,false);assert.equal(all.textContent,'Collapse all');
 }finally{dom.window.close();}
});
