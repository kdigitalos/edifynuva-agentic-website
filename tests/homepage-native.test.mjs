import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
test('featured programmes keep one open card and preserve their accessible disclosure states',()=>{
 const card=i=>`<div><button data-de-feature data-de-feature-color="#6B1FB8" data-de-feature-tint="#f5eefe" aria-expanded="false" aria-controls="p${i}"><span>Programme ${i}</span><span><span>+</span></span></button><div id="p${i}" hidden>Curriculum ${i}</div></div>`;
 const dom=new JSDOM('<main>'+card(1)+card(2)+'</main>',{runScripts:'outside-only'});
 try{
  dom.window.eval(readFileSync(new URL('../dev-home/homepage.js',import.meta.url),'utf8'));
  const d=dom.window.document,b=[...d.querySelectorAll('button')];
  b[0].click();assert.equal(d.getElementById('p1').hidden,false);
  b[1].click();assert.equal(d.getElementById('p1').hidden,true);assert.equal(b[0].getAttribute('aria-expanded'),'false');assert.equal(d.getElementById('p2').hidden,false);
  b[1].click();assert.equal(d.getElementById('p2').hidden,true);
 }finally{dom.window.close();}
});
