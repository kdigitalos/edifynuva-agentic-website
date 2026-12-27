import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import vm from 'node:vm';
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

// Exercise the reviewed content in the unchanged Production featured-card component.
test('Production homepage features the seven 2027 pathways with correct module totals',()=>{
 const home=readFileSync(new URL('../dev-home/home.dc.html',import.meta.url),'utf8');
 const script=home.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
 const C=vm.runInNewContext(script+';Component;',{DCLogic:class{props={};setState(s){Object.assign(this.state,s);}},React:{createElement(...args){return args;}},Date});
 const page=new C(),featured=page.renderVals().featured;
 const programmes=JSON.parse(readFileSync(new URL('../data/fde-2027.json',import.meta.url),'utf8')).programmes;
 assert.equal(featured.length,7);
 for(const p of programmes){
  const f=featured.find(f=>f.name===p.name);assert.ok(f,p.name);
  assert.equal(f.href,'/fde-'+p.id);assert.ok(f.chips.includes(p.total+' modules total'));
 }
 assert.equal(new Set(featured.map(p=>p.href)).size,7);
 assert.doesNotMatch(home,/fx-pd|pendulum|fds-hero/);
 page.state.fdeFeaturedOnly=false;assert.equal(page.renderVals().featured.length,7);
});
